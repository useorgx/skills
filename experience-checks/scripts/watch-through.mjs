#!/usr/bin/env node
/**
 * Watches a finished film, or listens to a finished track, from start to end.
 *
 *   node watch-through.mjs <file.mp4 | file.mp3 | ...> [--plan plan.json] [--out dir]
 *                         [--proof --url <where the film or its evidence lives> --version 1]
 *
 * plan: { "seconds": [min, max], "sound": true, "stillOk": [[from, to]], "loudness": [-20, -12] }
 *
 * Finds what a timeline can prove: black gaps, a picture that stops, silence, clipping,
 * loudness, length, shot lengths. Every fault names its second. Needs ffmpeg and ffprobe.
 * Exit code: 0 nothing to fix, 1 something to fix, 2 it could not be watched.
 */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { proofOf } from './proof.mjs';
const run = promisify(execFile);
const ff = async (args) => (await run('ffmpeg', ['-hide_banner', '-nostats', ...args], { maxBuffer: 64e6 })).stderr;
const spans = (log, name) => { const s = [...log.matchAll(new RegExp(`${name}_start: ?(-?[\\d.]+)`, 'g'))].map((m) => +m[1]); const e = [...log.matchAll(new RegExp(`${name}_end: ?(-?[\\d.]+)`, 'g'))].map((m) => +m[1]); return s.map((a, i) => [Math.max(0, a), e[i] ?? null]); };
const clock = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;

export async function watchThrough({ target, plan = {}, out }) {
  mkdirSync(out, { recursive: true });
  const info = JSON.parse((await run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', target])).stdout);
  const v = info.streams.find((s) => s.codec_type === 'video' && !s.disposition?.attached_pic); const a = info.streams.find((s) => s.codec_type === 'audio');
  const seconds = Number(info.format.duration); const findings = []; const held = []; const notChecked = []; const shots = [];
  const fail = (check, severity, at, seen, fix) => findings.push({ check, severity, where: { kind: 'time', seconds: Math.round(at * 10) / 10 }, seen, fix });
  const hold = (check, seen) => held.push({ check, seen });
  if (plan.seconds) { const [lo, hi] = plan.seconds; (seconds < lo || seconds > hi) ? fail('length', 'major', seconds, `Runs ${clock(seconds)}, asked for ${clock(lo)} to ${clock(hi)}.`, 'Cut or extend it to the length asked for.') : hold('length', `Runs ${clock(seconds)}.`); }
  const jobs = [];
  if (v) jobs.push((async () => {
    const log = await ff(['-i', target, '-an', '-vf', "scale=480:-2,blackdetect=d=0.4:pix_th=0.06,freezedetect=n=0.0008:d=1.5,select='gt(scene,0.3)',showinfo", '-f', 'null', '-']);
    const black = [...log.matchAll(/black_start:([\d.]+) black_end:([\d.]+)/g)].map((m) => [+m[1], +m[2]]);
    // Fading in from black and out to black is a choice, not a gap.
    const gaps = black.filter(([s, e]) => s > 0.5 && e < seconds - 0.5);
    gaps.length ? gaps.forEach(([s, e]) => fail('no black gaps', 'major', s, `Black from ${clock(s)} to ${clock(e)}.`, 'Close the gap or put a picture there.')) : hold('no black gaps', 'Something is on screen from start to end.');
    const frozen = spans(log, 'lavfi.freezedetect.freeze').map(([s, e]) => [s, e ?? seconds]).filter(([s, e]) => !black.some(([x, y]) => s >= x - 0.5 && e <= y + 0.5) && !(plan.stillOk ?? []).some(([x, y]) => s >= x && e <= y));
    frozen.length ? frozen.forEach(([s, e]) => fail('keeps moving', 'major', s, `The picture stops from ${clock(s)} to ${clock(e)}.`, 'Give the shot movement, or cut it shorter. If the hold is meant, list it in stillOk.')) : hold('keeps moving', 'The picture never stops for 1.5 s or more.');
    const cuts = [0, ...[...log.matchAll(/pts_time:([\d.]+)/g)].map((m) => +m[1]), seconds];
    for (let i = 1; i < cuts.length; i += 1) shots.push(Math.round((cuts[i] - cuts[i - 1]) * 10) / 10);
    hold('shots', `${shots.length} shot(s) by hard cut, longest ${Math.max(...shots)} s.`);
    await run('ffmpeg', ['-v', 'error', '-y', '-i', target, '-vf', `fps=12/${seconds},scale=480:-2,tile=4x3`, '-frames:v', '1', join(out, 'sheet.jpg')]);
  })());
  else notChecked.push({ check: 'picture', why: 'There is no picture in this file.' });
  if (a) jobs.push((async () => {
    const log = await ff(['-i', target, '-vn', '-af', 'silencedetect=n=-50dB:d=1.5,ebur128=peak=true', '-f', 'null', '-']);
    const quiet = spans(log, 'silence').map(([s, e]) => [s, e ?? seconds]).filter(([s, e]) => s > 0.5 && e < seconds - 0.5);
    quiet.length ? quiet.forEach(([s, e]) => fail('no dead air', 'major', s, `Silent from ${clock(s)} to ${clock(e)}.`, 'Carry the sound through, or make the silence shorter.')) : hold('no dead air', 'Sound carries from start to end.');
    const lufs = Number([...log.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1)?.[1]); const peak = Number([...log.matchAll(/Peak:\s+(-?[\d.]+|-inf) dBFS/g)].at(-1)?.[1]);
    const [lo, hi] = plan.loudness ?? [-24, -9];
    if (Number.isFinite(lufs)) (lufs < lo || lufs > hi) ? fail('loudness', 'major', 0, `Loudness is ${lufs} LUFS, wanted ${lo} to ${hi}.`, lufs < lo ? 'Turn it up.' : 'Turn it down.') : hold('loudness', `Loudness is ${lufs} LUFS.`);
    if (peak > -0.1) fail('sound is clean', 'major', 0, `Sound peaks at ${peak} dBFS, so it can crackle.`, 'Bring the peak under -1 dBFS.'); else hold('sound is clean', `Peak is ${peak} dBFS.`);
    notChecked.push({ check: 'sounds good', why: 'This measures sound, it does not hear music. A person has to listen.' });
  })());
  else if (plan.sound) fail('has sound', 'blocker', 0, 'There is no sound in this file.', 'Add the soundtrack.');
  else notChecked.push({ check: 'sound', why: 'There is no sound in this file.' });
  await Promise.all(jobs);
  notChecked.push({ check: 'is it good', why: 'Nothing here judges taste or story. A person has to watch it.' });
  const report = { schema: 1, target, length: seconds, findings, held, notChecked, shots };
  writeFileSync(join(out, 'watched-through.json'), JSON.stringify(report, null, 1));
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const argv = process.argv.slice(2); const opt = (n, d) => { const i = argv.indexOf(n); return i < 0 ? d : argv.splice(i, 2)[1]; };
  const plan = opt('--plan', null); const out = opt('--out', 'watched-through'); const url = opt('--url', null); const version = Number(opt('--version', 1)); const proof = argv.includes('--proof') && argv.splice(argv.indexOf('--proof'), 1); const target = argv[0];
  if (!target || !existsSync(target)) { console.error('Usage: node watch-through.mjs <film or track> [--plan plan.json] [--out dir]'); process.exit(2); }
  try {
    const r = await watchThrough({ target, plan: plan ? JSON.parse(readFileSync(plan, 'utf8')) : {}, out });
    if (proof) { writeFileSync(join(out, 'proof.json'), JSON.stringify(proofOf(r, { kind: 'playback', version, url, target }), null, 1)); if (!url) console.log('  proof.json has no link yet. Add --url with the place a reviewer can open.'); }
    console.log([`${r.findings.length} to fix, ${r.held.length} held, ${r.notChecked.length} not checked`, ...r.findings.map((f) => `  ${f.severity.padEnd(7)} ${f.check}: ${f.seen}\n          fix: ${f.fix}`), ...r.held.map((h) => `  held    ${h.check}: ${h.seen}`), ...r.notChecked.map((n) => `  not checked  ${n.check}: ${n.why}`)].join('\n'));
    process.exit(r.findings.length ? 1 : 0);
  } catch (e) { console.error(`Could not watch it: ${e.message.split('\n')[0]}`); process.exit(2); }
}
