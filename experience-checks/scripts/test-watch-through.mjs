#!/usr/bin/env node
/** One sound film and five with a fault planted at a known second. */
import { execFileSync } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { watchThrough } from './watch-through.mjs';
const dir = mkdtempSync(join(tmpdir(), 'watch-through-'));
const make = (name, vf, af, noAudio) => { const f = join(dir, `${name}.mp4`); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=s=320x180:r=24:d=10', ...(noAudio ? [] : ['-f', 'lavfi', '-i', 'sine=f=330:d=10']), '-vf', vf, ...(noAudio ? [] : ['-af', af]), '-c:v', 'libx264', '-preset', 'ultrafast', '-t', '10', f]); return f; };
const ok = 'volume=0.9';
const cases = [
  ['sound film', 'null', ok, null, null], ['black gap', "drawbox=t=fill:c=black:enable='between(t,4,6)'", ok, 'no black gaps', 4],
  ['picture stops', "loop=loop=72:size=1:start=72,setpts=N/24/TB", ok, 'keeps moving', 3], ['dead air', 'null', `${ok},volume=0:enable='between(t,5,8)'`, 'no dead air', 5],
  ['too quiet', 'null', 'volume=0.02', 'loudness', 0], ['no sound', 'null', null, 'has sound', 0],
];
let bad = 0;
await Promise.all(cases.map(async ([name, vf, af, want, at]) => {
  const r = await watchThrough({ target: make(name.replace(/ /g, '-'), vf, af, af === null), plan: { sound: true, seconds: [9, 11] }, out: join(dir, name.replace(/ /g, '-')) });
  const hit = r.findings.find((f) => f.check === want); const good = want ? hit && Math.abs(hit.where.seconds - at) < 0.6 : !r.findings.length;
  if (!good) bad += 1; console.log(`${good ? 'ok  ' : 'FAIL'} ${name}: ${r.findings.map((f) => `${f.check} at ${f.where.seconds}`).join(', ') || 'nothing to fix'}`);
}));
console.log(bad ? `${bad} wrong` : 'all caught at the right second, no false alarm'); process.exit(bad ? 1 : 0);
