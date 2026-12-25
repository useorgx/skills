#!/usr/bin/env node
/** One sound piece, one that plays a sound file it never puts on the page, and nine broken in one way each. Every fault has to be caught, and the sound piece has to come back clean. */
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { goThrough } from './go-through.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');

const piece = (o = {}) => `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><title>t</title>
<style>body{margin:0;background:#cde;overflow:hidden}canvas{display:block}button{position:fixed;left:16px;bottom:16px;width:${o.tiny ? 14 : 64}px;height:${o.tiny ? 14 : 48}px;font-size:${o.tiny ? 6 : 14}px;padding:0}${o.wide ? '#w{position:absolute;width:900px;height:10px;background:#123}body{overflow:auto}' : ''}</style>
<canvas id=c></canvas><button id=hop>Hop</button>${o.wide ? '<div id=w></div>' : ''}<script>
const c=document.getElementById('c'),g=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
let x=200,hops=0,t=0,ac;${o.file ? `const n=16000,b=new Uint8Array(44+n),d=new DataView(b.buffer),w=(i,s)=>[...s].forEach((c,k)=>b[i+k]=c.charCodeAt());w(0,'RIFF');d.setUint32(4,36+n,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);w(36,'data');d.setUint32(40,n,true);for(let i=0;i<n;i++)b[44+i]=128+30*Math.sin(i/3);const tone=URL.createObjectURL(new Blob([b],{type:'audio/wav'}));` : ''}
const sound=()=>{${o.silent ? '' : o.file ? "new Audio(tone).play()" : `ac=ac||new AudioContext();const s=ac.createOscillator(),v=ac.createGain();v.gain.value=${o.loud ? 3 : 0.2};s.connect(v);v.connect(ac.destination);s.start();s.stop(ac.currentTime+.4)`}};
addEventListener('keydown',e=>{${o.dead ? '' : "if(e.key=='ArrowRight')x=(x+60)%innerWidth;if(e.key=='ArrowLeft')x=(x+innerWidth-60)%innerWidth;"}sound()});
document.getElementById('hop').onclick=()=>{hops++;sound();${o.throws ? "null.x;" : ''}};
window.__work={state:()=>({x:${o.stuck ? 'Math.min(x,500)' : 'x'},hops})};
function draw(){t++;${o.blank ? 'g.fillStyle="#cde";g.fillRect(0,0,c.width,c.height);' : `g.fillStyle="#cde";g.fillRect(0,0,c.width,c.height);g.fillStyle="#274";g.fillRect(0,c.height*.7,c.width,c.height);g.fillStyle="#123";g.beginPath();g.arc(x,c.height*.6-(hops%2)*90+Math.sin(t/${o.frozen ? '1e9' : '9'})*24,60,0,7);g.fill();`}
${o.halts ? 'if(hops>1)return;' : ''}requestAnimationFrame(draw)}draw();
</script>`;
const plan = { moves: true, sounds: true, progress: 'x', controls: [{ key: 'ArrowRight', changes: 'x' }, { key: 'ArrowLeft', changes: 'x' }, { name: 'press Hop', selector: '#hop', changes: 'hops' }] };
const cases = [
  ['sound piece', {}, null], ['plays a sound file', { file: true }, null], ['dead keys', { dead: true }, 'answers'], ['blank screen', { blank: true }, 'opens'], ['silent', { silent: true }, 'makes sound'],
  ['too loud', { loud: true }, 'sound is clean'], ['frozen until touched', { frozen: true }, 'moves'], ['throws on press', { throws: true }, 'runs clean'],
  ['stops drawing', { halts: true }, 'keeps going'], ['wider than a phone', { wide: true }, 'works on a phone'], ['tiny button', { tiny: true }, 'touch targets'],
];
const dir = mkdtempSync(join(tmpdir(), 'go-through-')); let bad = 0;
const one = async ([name, fault, want], i) => {
  const file = join(dir, `${i}.html`); writeFileSync(file, piece(fault));
  const r = await goThrough({ target: file, plan, out: join(dir, String(i)), seconds: 5, seed: 7, chromium });
  const got = r.findings.map((f) => f.check); const ok = want ? got.includes(want) : got.length === 0;
  if (!ok) bad += 1; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${got.join(', ') || 'nothing to fix'}`);
};
const queue = cases.map((c, i) => [c, i]);
await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) { const [c, i] = queue.shift(); await one(c, i); } }));
console.log(bad ? `${bad} wrong` : 'all caught, no false alarm'); process.exit(bad ? 1 : 0);
