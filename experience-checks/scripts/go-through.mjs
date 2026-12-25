#!/usr/bin/env node
/**
 * Goes through a running piece the way a person would, and writes down what happened.
 *
 *   node go-through.mjs <file.html | http(s) url> [--plan plan.json] [--out dir] [--seconds 12] [--seed 1]
 *                       [--proof --url <where the piece or its evidence lives> --version 1]
 *
 * It opens the piece, watches it untouched, tries every control the plan names,
 * roams with a seeded mix of those controls, then pushes every setting to both ends. Everything it says was observed.
 * Whatever it could not observe goes in `notChecked`; it is never counted as passed.
 *
 * Exit code: 0 nothing to fix, 1 something to fix, 2 the piece could not be gone through.
 * Needs Playwright with Chromium. No model call, no network beyond the piece itself.
 */
import { mkdirSync, writeFileSync, readFileSync, existsSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { proofOf } from './proof.mjs';

/** Fewer actions than this while roaming proves nothing. */
const MIN_ACTIONS = 8;

const DEFAULT_PLAN = {
  // What a person can do here. `expect: "picture"` means the screen has to answer.
  controls: [],
  // Set true when the piece is meant to move, make sound, or be used on a phone.
  moves: null,
  sounds: null,
  phone: true,
  // Clicked first, if the piece waits for a person to begin.
  start: null,
  // Facts the piece reports about itself through window.__work.state().
  goals: [],
  // Facts that have to stay true at every setting, not only the one it opens with.
  always: [],
  // Settings to push to both ends. null finds every slider, number box and list on the page.
  // A setting is { selector, name, values }. false leaves this out and says so.
  limits: null,
  // Name of a number in state() that has to keep changing while someone plays.
  progress: null,
};

export function parseArgs(argv) {
  const out = { target: null, plan: null, out: 'went-through', seconds: 12, seed: 1, proof: false, url: null, version: 1 };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--plan') out.plan = argv[++i];
    else if (a === '--out') out.out = argv[++i];
    else if (a === '--seconds') out.seconds = Number(argv[++i]);
    else if (a === '--seed') out.seed = Number(argv[++i]);
    else if (a === '--proof') out.proof = true;
    else if (a === '--url') out.url = argv[++i];
    else if (a === '--version') out.version = Number(argv[++i]);
    else if (!out.target) out.target = a;
  }
  return out;
}

export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Runs before the piece's own code: counts frames, hears sound, catches errors. */
function witness() {
  const w = { frames: 0, last: performance.now(), gap: 0, errors: [], peak: 0, heard: 0, contexts: 0 };
  Object.defineProperty(window, '__witness', { value: w });
  // A sound file can play without ever being on the page, so remember each one that starts.
  Object.defineProperty(window, '__played', { value: new Set() }); const start = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function play(...a) { window.__played.add(this); return start.apply(this, a); };
  addEventListener('error', (e) => { if (w.errors.length < 20) w.errors.push(String(e.message || e.type)); });
  addEventListener('unhandledrejection', (e) => { if (w.errors.length < 20) w.errors.push(String(e.reason && e.reason.message ? e.reason.message : e.reason)); });
  const raf = window.requestAnimationFrame.bind(window);
  // Only frames the piece itself asks for are counted.
  window.requestAnimationFrame = (cb) => raf((t) => { w.frames += 1; const now = performance.now(); w.gap = Math.max(w.gap, now - w.last); w.last = now; return cb(t); });
  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC) {
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (to, ...rest) {
      const done = connect.call(this, to, ...rest);
      try {
        if (to && to === this.context.destination && !(this.context instanceof OfflineAudioContext)) {
          const tap = this.context.createAnalyser();
          tap.fftSize = 2048;
          connect.call(this, tap);
          const buf = new Float32Array(2048);
          w.contexts += 1;
          setInterval(() => { tap.getFloatTimeDomainData(buf); let p = 0; for (const v of buf) p = Math.max(p, Math.abs(v)); w.peak = Math.max(w.peak, p); if (p > 0.003) w.heard += 1; }, 100);
        }
      } catch { /* a piece's own sound graph is never broken by listening to it */ }
      return done;
    };
  }
}

/**
 * How different two pictures are, 0 to 255: over the whole screen, and in the one
 * part (1 of 96) that changed most, since a button lighting up is an answer too.
 */
async function compare(judge, a, b) {
  return judge.evaluate(async ([one, two]) => {
    const W = 192; const H = 128; const NX = 12; const NY = 8;
    const load = async (src) => { const i = new Image(); i.src = `data:image/jpeg;base64,${src}`; await i.decode(); const c = new OffscreenCanvas(W, H); const g = c.getContext('2d'); g.drawImage(i, 0, 0, W, H); return g.getImageData(0, 0, W, H).data; };
    const [p, q] = [await load(one), await load(two)];
    let sum = 0; const cell = new Float64Array(NX * NY);
    for (let i = 0; i < p.length; i += 4) {
      const d = (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2])) / 3;
      const n = i / 4; sum += d; cell[Math.floor((n % W) / (W / NX)) + NX * Math.floor(Math.floor(n / W) / (H / NY))] += d;
    }
    let k = 0; cell.forEach((v, i) => { if (v > cell[k]) k = i; });
    return { change: sum / (W * H), part: cell[k] / ((W * H) / (NX * NY)), box: [(k % NX) / NX, Math.floor(k / NX) / NY, 1 / NX, 1 / NY] };
  }, [a.toString('base64'), b.toString('base64')]);
}

/** The words, switches and values a person can read off the page's own controls. */
const readout = (page) => page.evaluate(() => {
  const words = (document.body?.innerText ?? '').replace(/\s+/g, ' ').slice(0, 20000);
  const set = [...document.querySelectorAll('input,select,textarea,[aria-pressed],[aria-checked],[aria-expanded],[aria-selected]')].slice(0, 400)
    .map((e) => [e.checked ?? '', e.value ?? '', ...['pressed', 'checked', 'expanded', 'selected'].map((k) => e.getAttribute(`aria-${k}`) ?? '')].join('|'));
  return { words, set: set.join(';') };
}).catch(() => null);

async function detail(judge, a) {
  return judge.evaluate(async (src) => {
    const i = new Image(); i.src = `data:image/jpeg;base64,${src}`; await i.decode();
    const c = new OffscreenCanvas(96, 60); const g = c.getContext('2d'); g.drawImage(i, 0, 0, 96, 60);
    const d = g.getImageData(0, 0, 96, 60).data; let m = 0; const l = [];
    for (let k = 0; k < d.length; k += 4) { const v = (d[k] + d[k + 1] + d[k + 2]) / 3; l.push(v); m += v; }
    m /= l.length; return Math.sqrt(l.reduce((s, v) => s + (v - m) ** 2, 0) / l.length);
  }, a.toString('base64'));
}

export async function act(page, control, size) {
  const { width, height } = size;
  const at = control.at ? [control.at[0] * width, control.at[1] * height] : [width / 2, height / 2];
  const hold = control.ms ?? 500;
  if (control.key) { await page.keyboard.down(control.key); await page.waitForTimeout(hold); await page.keyboard.up(control.key); }
  else if (control.set) await page.locator(control.selector).first().evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, control.set);
  else if (control.selector) await page.locator(control.selector).first().click({ timeout: 12000 });
  else if (control.drag) { await page.mouse.move(...at); await page.mouse.down(); await page.mouse.move(at[0] + control.drag[0] * width, at[1] + control.drag[1] * height, { steps: 8 }); await page.waitForTimeout(60); await page.mouse.up(); }
  else if (control.wheel) { await page.mouse.move(...at); await page.mouse.wheel(0, control.wheel); }
  else if (control.move) { await page.mouse.move(control.move[0] * width, control.move[1] * height, { steps: 6 }); }
  else await page.mouse.click(...at);
  await page.waitForTimeout(control.after ?? 250);
}

export const nameOf = (c) => c.name ?? (c.key ? `press ${c.key}` : c.selector ? `click ${c.selector}` : c.drag ? 'drag' : c.wheel ? 'scroll' : c.move ? 'move the pointer' : 'click');

const readState = (page) => page.evaluate(() => { try { return window.__work?.state ? JSON.parse(JSON.stringify(window.__work.state())) : null; } catch (e) { return { __error: String(e) }; } });

async function openAt(browser, url, size, plan, phone) {
  const context = await browser.newContext({ viewport: size, deviceScaleFactor: 1, ...(phone ? { hasTouch: true, isMobile: true } : {}) });
  await context.addInitScript(witness);
  const page = await context.newPage();
  const errors = []; let bytes = 0;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('crash', () => errors.push('the tab crashed'));
  page.on('response', async (r) => { try { bytes += (await r.body()).length; } catch { /* streamed or gone */ } });
  const t0 = Date.now();
  await page.goto(url, { waitUntil: 'load', timeout: 45000 });
  const loadMs = Date.now() - t0;
  await page.waitForTimeout(1200);
  if (plan.start) await act(page, plan.start, size).catch((e) => errors.push(`could not begin: ${e.message.split('\n')[0]}`));
  await page.waitForTimeout(600);
  return { context, page, errors, loadMs, weigh: () => bytes };
}

/** Every setting on the page a person can push, with its two ends and the steps between. */
const settingsOn = (page) => page.evaluate(() => [...document.querySelectorAll('input[type=range],input[type=number][min][max],select')].filter((e) => !e.disabled && e.getClientRects().length).slice(0, 8).map((e, i) => {
  e.dataset.goThrough = String(i);
  const name = (e.getAttribute('aria-label') || e.labels?.[0]?.innerText || e.id || e.name || `setting ${i + 1}`).trim().replace(/\s+/g, ' ').slice(0, 60);
  if (e.tagName === 'SELECT') return { selector: `[data-go-through="${i}"]`, name, values: [...e.options].filter((o) => !o.disabled).slice(0, 8).map((o) => o.value), list: true };
  const lo = Number(e.min || 0); const hi = Number(e.max || 100); const step = Number(e.step) || (e.step === 'any' ? (hi - lo) / 100 : 1);
  const near = (v) => String(Number(Math.min(hi, lo + Math.round((v - lo) / step) * step).toFixed(6)));
  return { selector: `[data-go-through="${i}"]`, name, values: [...new Set([0, 0.25, 0.5, 0.75, 1].map((k) => near(lo + (hi - lo) * k)))] };
}));

const inRange = (g, state) => { const v = state?.[g.key]; return (g.min === undefined || v >= g.min) && (g.max === undefined || v <= g.max) && (g.is === undefined || v === g.is); };

export async function goThrough({ target, plan: planIn = {}, out, seconds = 12, seed = 1, chromium }) {
  const plan = { ...DEFAULT_PLAN, ...planIn };
  const isUrl = /^https?:/.test(target);
  const url = isUrl ? target : pathToFileURL(resolve(target)).href;
  mkdirSync(out, { recursive: true });
  const size = { width: 1280, height: 800 };
  const findings = []; const held = []; const notChecked = []; const stills = []; const steps = [];
  const fail = (check, severity, where, seen, fix) => findings.push({ check, severity, where, seen, fix });
  const hold = (check, seen) => held.push({ check, seen });
  const skip = (check, why) => notChecked.push({ check, why });
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const judge = await (await browser.newContext()).newPage();
  const started = Date.now();
  try {
    const run = await openAt(browser, url, size, plan, false);
    const { page, errors } = run;
    const clock = Date.now();
    const at = () => Math.round((Date.now() - clock) / 100) / 10;
    const snap = async (name) => { const buf = await page.screenshot({ type: 'jpeg', quality: 72, timeout: 20000 }); const file = `${String(stills.length).padStart(2, '0')}-${name.replace(/[^a-z0-9]+/gi, '-').slice(0, 28).toLowerCase()}.jpg`; writeFileSync(join(out, file), buf); stills.push({ file, at: at(), name }); return buf; };

    // 1. It opens to something.
    const first = await snap('open');
    const spread = await detail(judge, first);
    if (spread < 2.5) fail('opens', 'blocker', { kind: 'time', seconds: 0 }, 'The first screen is one flat colour.', 'Show something real within two seconds of opening.');
    else hold('opens', `Opened in ${(run.loadMs / 1000).toFixed(1)} s to a picture, not a blank screen.`);

    // 2. Untouched: this is the baseline every control is measured against.
    const idle = []; let prev = first; const said = await readout(page);
    for (let i = 0; i < 4; i += 1) { await page.waitForTimeout(450); const b = await page.screenshot({ type: 'jpeg', quality: 72, timeout: 20000 }); idle.push(await compare(judge, prev, b)); prev = b; }
    const saidLater = await readout(page); const quietWords = said && saidLater && said.words === saidLater.words; const quietSet = said && saidLater && said.set === saidLater.set;
    const still = Math.max(...idle.map((d) => d.change)); const stillPart = Math.max(...idle.map((d) => d.part));
    if (plan.moves === true) (stillPart < 0.4 ? fail('moves', 'major', { kind: 'time', seconds: at() }, 'Nothing moves while it is left alone.', 'Give the piece life of its own before anyone touches it.') : hold('moves', 'Moves on its own.'));
    else if (plan.moves === null) skip('moves', 'The plan does not say whether it should move on its own.');

    // 3. Each control, on its own. State beats pixels when the piece reports it.
    for (const control of plan.controls) {
      const name = nameOf(control);
      const beforeState = await readState(page); const saidBefore = await readout(page); const before = await page.screenshot({ type: 'jpeg', quality: 72, timeout: 20000 });
      let broke = null;
      try { await act(page, control, size); } catch (e) { broke = e.message.split('\n')[0]; }
      const after = await snap(name); const afterState = await readState(page); const saidAfter = await readout(page);
      const diff = await compare(judge, before, after);
      const watched = control.changes ? { before: beforeState?.[control.changes], after: afterState?.[control.changes] } : null;
      // A slider always shows its own new value, so moving one proves nothing by itself.
      const readBack = saidBefore && saidAfter && ((quietWords && saidBefore.words !== saidAfter.words) || (quietSet && !control.set && saidBefore.set !== saidAfter.set));
      const seen = diff.change > still * 1.6 + 0.35 || diff.part > stillPart * 1.6 + 2.5;
      const answered = watched && beforeState ? JSON.stringify(watched.before) !== JSON.stringify(watched.after) : seen || readBack;
      steps.push({ at: at(), name, change: Math.round(diff.change * 100) / 100, box: diff.box, still: stills.at(-1).file, answered: broke ? false : answered, ...(watched ? { watched } : {}) });
      const where = { kind: 'control', control: name, seconds: at(), box: diff.box };
      if (broke) fail('answers', 'blocker', where, `Could not ${name}: ${broke}`, 'Make the control reachable where the plan says it is.');
      else if (answered) hold('answers', watched && beforeState ? `${name}: ${control.changes} went from ${JSON.stringify(watched.before)} to ${JSON.stringify(watched.after)}.` : seen ? `${name}: the picture answered.` : `${name}: a number, word or switch on the page changed. The picture itself did not clearly change.`);
      else if (watched && beforeState && watched.before === undefined && watched.after === undefined) skip(`answers: ${name}`, `The piece does not report "${control.changes}", so nothing can say whether it changed. Report it, or correct the plan.`);
      else if (watched && beforeState) fail('answers', 'blocker', where, `${name}: "${control.changes}" stayed at ${JSON.stringify(watched.after)}.`, `Make "${name}" change ${control.changes}, or take the control away.`);
      else if (still > 3 || stillPart > 12) skip(`answers: ${name}`, 'The piece moves so much by itself that a picture cannot show whether it answered. Report state through window.__work.state().');
      else fail('answers', 'major', where, `${name}: the picture did not change more than it does untouched.`, `Make "${name}" do something a person can see, or take the control away.`);
    }
    if (!plan.controls.length) skip('answers', 'The plan names no controls.');

    // 4. Roam: a seeded mix, long enough to reach the places a first look does not.
    if (plan.controls.length && seconds > 0) {
      const next = rng(seed); let quiet = 0; let worst = 0; let quietAt = 0; const track = []; let last = await page.screenshot({ type: 'jpeg', quality: 72, timeout: 20000 });
      const end = Date.now() + seconds * 1000;
      while (Date.now() < end) {
        const c = plan.controls[Math.floor(next() * plan.controls.length)];
        await act(page, { ...c, after: 60, ms: Math.min(c.ms ?? 300, 600) }, size).catch(() => {});
        const b = await page.screenshot({ type: 'jpeg', quality: 72, timeout: 20000 }); const d = await compare(judge, last, b); last = b;
        const state = await readState(page); const v = plan.progress && state ? state[plan.progress] : null;
        track.push({ at: at(), frames: await page.evaluate(() => window.__witness.frames).catch(() => null), control: nameOf(c), change: Math.round(d.change * 100) / 100, ...(state ? { state } : {}) });
        const same = plan.progress && state ? track.length > 1 && JSON.stringify(track.at(-2).state?.[plan.progress]) === JSON.stringify(v) : d.part < 0.3;
        quiet = same ? quiet + 1 : 0; if (quiet > worst) { worst = quiet; quietAt = at(); }
      }
      await snap('after roaming');
      const f1 = await page.evaluate(() => window.__witness.frames).catch(() => null);
      steps.push({ at: at(), name: 'roam', track });
      // It drew before, and from this action to the end it drew nothing more.
      const from = track.findIndex((s) => s.frames !== null && s.frames === f1);
      const stopped = f1 > 0 && from >= 0 && track.length - from >= 3 ? track[from] : null;
      if (f1 === null) fail('keeps going', 'blocker', { kind: 'time', seconds: at() }, 'The piece stopped responding while it was being used.', 'Find what locks the page and remove it.');
      else if (stopped) fail('keeps going', 'blocker', { kind: 'time', seconds: stopped.at }, 'The piece stopped drawing while it was being used.', 'Keep the draw loop alive after an error or at the end of a round.');
      else if (worst >= 6) fail('gets stuck', 'major', { kind: 'time', seconds: quietAt }, plan.progress ? `"${plan.progress}" did not change through ${worst} actions in a row.` : `Nothing changed through ${worst} actions in a row.`, 'Give a person a way on from there.');
      else if (track.length < MIN_ACTIONS) skip('keeps going', `Only ${track.length} action(s) fitted in ${seconds} s on this machine, too few to say. Run it for longer, or where there is a graphics card.`);
      else hold('keeps going', `Used for ${seconds} s with ${track.length} actions without stopping or getting stuck.`);
    } else skip('keeps going', 'No controls to roam with.');

    // 5. What the piece says about itself.
    const state = await readState(page);
    if (plan.goals.length && !state) for (const g of plan.goals) skip(`goal: ${g.name}`, 'The piece does not report its state (window.__work.state).');
    else for (const g of plan.goals) {
      const v = state[g.key]; const ok = inRange(g, state);
      if (ok) hold(`goal: ${g.name}`, `${g.key} is ${JSON.stringify(v)}.`);
      else fail(`goal: ${g.name}`, g.severity ?? 'major', { kind: 'state', key: g.key }, `${g.key} is ${JSON.stringify(v)}${g.min !== undefined ? `, needs at least ${g.min}` : ''}${g.max !== undefined ? `, needs at most ${g.max}` : ''}${g.is !== undefined ? `, needs ${JSON.stringify(g.is)}` : ''}.`, g.fix ?? `Bring ${g.key} into range.`);
    }

    // 6. Sound.
    const heard = await page.evaluate(() => ({ ...window.__witness, files: [...new Set([...window.__played, ...document.querySelectorAll('audio,video')])].filter((m) => !m.paused && !m.muted && m.currentTime > 0).length })).catch(() => null);
    if (plan.sounds === true && heard) {
      if (heard.heard > 0 || heard.files > 0) hold('makes sound', heard.files ? 'A sound file played.' : `Sound came out, peak ${heard.peak.toFixed(2)}.`);
      else fail('makes sound', 'major', { kind: 'time', seconds: at() }, 'No sound came out while it was being used.', 'Start the sound on the first press, and check that it reaches the speakers.');
      if (heard.peak > 1) fail('sound is clean', 'major', { kind: 'time', seconds: at() }, `Sound peaks at ${heard.peak.toFixed(2)}, past the 1.00 a speaker can play.`, 'Turn the mix down or add a limiter.');
      skip('sounds good', 'This hears level, not music. A person has to listen.');
    } else if (plan.sounds === null) skip('makes sound', 'The plan does not say whether it should make sound.');

    // 7. Errors, size, and what this machine cannot tell.
    const all = [...new Set([...errors, ...(heard?.errors ?? [])])];
    if (all.length) fail('runs clean', 'blocker', { kind: 'error' }, `${all.length} error(s) while it ran: ${all[0].slice(0, 160)}`, 'Fix the first error, then go through it again.');
    else hold('runs clean', 'No errors from open to end.');
    const gpu = await page.evaluate(() => { const g = document.createElement('canvas').getContext('webgl'); if (!g) return null; const e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown'; }).catch(() => null);
    if (!gpu || /swiftshader|llvmpipe|software/i.test(gpu)) skip('runs smoothly', 'This machine draws without a graphics card, so its speed says nothing about a person\'s.');
    else { const r = await page.evaluate(() => new Promise((ok) => { const a = window.__witness.frames; const t = performance.now(); setTimeout(() => ok(((window.__witness.frames - a) * 1000) / (performance.now() - t)), 2000); })); if (r > 0 && r < 30) fail('runs smoothly', 'major', { kind: 'time', seconds: at() }, `Draws ${r.toFixed(0)} pictures a second.`, 'Cut the heaviest thing on screen until it holds 30 or more.'); else hold('runs smoothly', `Draws ${r.toFixed(0)} pictures a second here.`); }
    const weight = isUrl ? run.weigh() : statSync(resolve(target)).size + run.weigh() * 0;
    await run.context.close();

    // 8. Pushed to its limits, on a fresh copy each time so one setting cannot hide another.
    const limits = [];
    if (plan.limits === false) skip('holds at its limits', 'The plan leaves this out, so it was only used at its own settings.');
    else {
      const scout = await openAt(browser, url, size, plan, false); const settings = Array.isArray(plan.limits) ? plan.limits : await settingsOn(scout.page); await scout.context.close();
      if (!settings.length) skip('holds at its limits', 'No slider, number box or list was found. Name the settings in the plan under limits.');
      /** Puts one setting at one value and says what went wrong there, or null. */
      const tryAt = async (setting, value) => {
        const t = await openAt(browser, url, size, plan, false);
        try {
          if (!Array.isArray(plan.limits)) await settingsOn(t.page);
          const was = t.errors.length;
          await act(t.page, { selector: setting.selector, set: String(value), after: 700 }, size);
          for (const c of setting.then ?? []) await act(t.page, c, size);
          const buf = await t.page.screenshot({ type: 'jpeg', quality: 72, timeout: 20000 }); const own = await readState(t.page); const frames = async () => t.page.evaluate(() => window.__witness.frames).catch(() => null);
          const f0 = await frames(); await t.page.waitForTimeout(300); const f2 = await frames(); const caught = [...t.errors.slice(was), ...(await t.page.evaluate(() => window.__witness.errors).catch(() => []))];
          const broken = plan.always.find((g) => own && !inRange(g, own));
          const seen = f2 === null ? 'The piece stopped responding.' : caught.length ? `Error: ${caught[0].slice(0, 140)}` : await detail(judge, buf) < 2.5 ? 'The screen went to one flat colour.' : f0 > 5 && f2 === f0 ? 'The piece stopped drawing.' : broken ? `${broken.name ?? broken.key}: ${broken.key} is ${JSON.stringify(own[broken.key])}.` : null;
          return { value, seen, buf };
        } catch (e) { return { value, seen: `Could not set it: ${e.message.split('\n')[0]}`, buf: null }; } finally { await t.context.close(); }
      };
      await Promise.all(settings.map(async (setting) => {
        const values = setting.values; const ends = setting.list || values.length <= 2 ? values : [values[0], values.at(-1)];
        const tried = await Promise.all(ends.map((v) => tryAt(setting, v)));
        // Broken at one end and sound at the other: walk in from the sound end to find where it starts.
        if (!setting.list && values.length > 2 && Boolean(tried[0].seen) !== Boolean(tried.at(-1).seen)) tried.push(...await Promise.all(values.slice(1, -1).map((v) => tryAt(setting, v))));
        const order = values.map((v) => tried.find((t) => t.value === v)).filter(Boolean); const down = Boolean(tried[0].seen) && !tried.find((t) => t.value === values.at(-1))?.seen;
        const first = (down ? [...order].reverse() : order).find((t) => t.seen) ?? null;
        for (const t of order.filter((q) => q.buf && (ends.includes(q.value) || q === first))) { const file = `limit-${setting.name.replace(/[^a-z0-9]+/gi, '-').slice(0, 24).toLowerCase()}-${String(t.value).replace(/[^a-z0-9.-]+/gi, '-').slice(0, 16)}.jpg`; writeFileSync(join(out, file), t.buf); t.file = file; stills.push({ file, at: 0, name: `${setting.name} at ${t.value}` }); }
        limits.push({ name: setting.name, tried: order.map((t) => ({ value: t.value, held: !t.seen, ...(t.seen ? { seen: t.seen } : {}), ...(t.file ? { still: t.file } : {}) })), breaksAt: first?.value ?? null });
        if (first) fail('holds at its limits', 'major', { kind: 'setting', setting: setting.name, value: first.value, ...(first.file ? { still: first.file } : {}) }, `${setting.name} at ${first.value}: ${first.seen}`, `Make it hold there, or stop ${setting.name} before ${first.value}.`);
        else hold('holds at its limits', `${setting.name}: still running at ${ends.join(' and ')}.`);
      }));
      if (settings.length) skip('looks right at its limits', `${stills.filter((q) => q.file.startsWith('limit-')).length} picture(s) were saved with the settings pushed. Look at each one: a broken picture can still be running.`);
    }

    // 9. A phone.
    if (plan.phone) {
      const small = { width: 390, height: 844 };
      const p = await openAt(browser, url, small, { ...plan, start: plan.start }, true);
      const buf = await p.page.screenshot({ type: 'jpeg', quality: 72, timeout: 20000 }); writeFileSync(join(out, 'phone.jpg'), buf); stills.push({ file: 'phone.jpg', at: 0, name: 'phone' });
      const m = await p.page.evaluate(() => {
        const small = [...document.querySelectorAll('button,a[href],input,select,[role=button]')].filter((e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.pointerEvents !== 'none' && (r.width < 24 || r.height < 24) && !(e.tagName === 'A' && s.display === 'inline') && e.type !== 'range' && e.type !== 'checkbox' && e.type !== 'radio'; }).length;
        return { wide: Math.max(document.documentElement.scrollWidth, innerWidth), small };
      });
      if (await detail(judge, buf) < 2.5) fail('works on a phone', 'blocker', { kind: 'phone' }, 'The phone screen is one flat colour.', 'Fit the piece to a 390 pixel screen.');
      else if (m.wide - small.width > 4) fail('works on a phone', 'major', { kind: 'phone' }, `It is ${m.wide - small.width} pixels wider than a phone.`, 'Stop it scrolling sideways.');
      else if (p.errors.length) fail('works on a phone', 'blocker', { kind: 'phone' }, `Error on a phone: ${p.errors[0].slice(0, 140)}`, 'Fix the error at phone size.');
      else hold('works on a phone', 'Fits a 390 pixel screen and opens without errors.');
      if (m.small) fail('touch targets', 'minor', { kind: 'phone' }, `${m.small} control(s) are under 24 pixels on a phone.`, 'Make each at least 24 pixels, better 44.');
      if (plan.controls.length && plan.controls.every((c) => c.key)) fail('touch controls', 'major', { kind: 'phone' }, 'Every control in the plan is a keyboard key. A phone has none.', 'Add a touch control for each key.');
      await p.context.close();
    }

    skip('is it good', 'Nothing here judges taste. Put two versions side by side and ask a person.');
    const rank = { blocker: 0, major: 1, minor: 2 };
    findings.sort((a, b) => rank[a.severity] - rank[b.severity]);
    const report = { schema: 1, target, seed, seconds, took: Math.round((Date.now() - started) / 1000), bytes: weight, untouched: Math.round(still * 100) / 100, reportsState: Boolean(state), findings, held, notChecked, limits, steps, stills };
    writeFileSync(join(out, 'went-through.json'), JSON.stringify(report, null, 1));
    return report;
  } finally { await browser.close(); }
}

export function summary(r) {
  const line = (f) => `  ${f.severity.padEnd(7)} ${f.check}: ${f.seen}\n          fix: ${f.fix}`;
  return [`${r.findings.length} to fix, ${r.held.length} held, ${r.notChecked.length} not checked (${r.took} s)`, ...r.findings.map(line), ...r.held.map((h) => `  held    ${h.check}: ${h.seen}`), ...r.notChecked.map((n) => `  not checked  ${n.check}: ${n.why}`)].join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const a = parseArgs(process.argv.slice(2));
  if (!a.target || (!/^https?:/.test(a.target) && !existsSync(a.target))) { console.error('Usage: node go-through.mjs <file.html | url> [--plan plan.json] [--out dir] [--seconds 12] [--seed 1] [--proof --url <link> --version 1]'); process.exit(2); }
  let chromium;
  try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { console.error('Playwright is not installed here, so nothing was gone through. Install playwright and its Chromium, or say the piece was not checked.'); process.exit(2); }
  try {
    const r = await goThrough({ ...a, plan: a.plan ? JSON.parse(readFileSync(a.plan, 'utf8')) : {}, chromium });
    if (a.proof) { writeFileSync(join(a.out, 'proof.json'), JSON.stringify(proofOf(r, { kind: 'runtime', version: a.version, url: a.url ?? (/^https:/.test(a.target) ? a.target : null), target: a.target }), null, 1)); if (!a.url && !/^https:/.test(a.target)) console.log('  proof.json has no link yet. Add --url with the place a reviewer can open.'); }
    console.log(summary(r)); process.exit(r.findings.some((f) => f.severity !== 'minor') ? 1 : 0);
  } catch (e) { console.error(`Could not go through it: ${e.message}`); process.exit(2); }
}
