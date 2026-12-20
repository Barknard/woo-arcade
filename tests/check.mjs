// Run the actual drawing and input functions against deterministic clock,
// audio, and canvas doubles. Use poses.html for visual review in a browser.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL('../site/'+p,import.meta.url));
const code=['art.js','moves.js','game.js'].map(f=>read(f).toString()).join('\n');
const wave=read('stadium.wav');
assert.equal(wave.toString('ascii',0,4),'RIFF');
assert.equal(wave.readUInt32LE(wave.indexOf('data')+4)/wave.readUInt32LE(28),30);
let stack=0,draws=0;
const ctx={
 getImageData:()=>({data:new Uint8Array(186*46*4)}),
 createLinearGradient:()=>({addColorStop(){}}),
 save(){stack++},restore(){assert.ok(stack-- > 0)},
 drawImage(image,x,y,w,h,...rest){
  assert.ok([x,y,w,h,...rest].every(Number.isFinite));
  assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=image.naturalWidth&&y+h<=image.naturalHeight,image.src);
  draws++;
 }
};
const noop=()=>{};
const canvas=new Proxy(ctx,{get:(target,key)=>target[key]??noop});
const element=()=>({style:{setProperty:noop},getContext:()=>canvas,dataset:{},classList:{add:noop,remove:noop},offsetWidth:1550,addEventListener:noop});
class Picture{
 set src(src){
  this.path=src;
  const bytes=read(src);
  this.naturalWidth=bytes.readUInt32BE(16);
  this.naturalHeight=bytes.readUInt32BE(20);
  this.complete=true;
 }
 get src(){return this.path}
}
const node=()=>({gain:{value:1,setValueAtTime:noop,linearRampToValueAtTime:noop,setTargetAtTime:noop,cancelScheduledValues:noop},frequency:{},Q:{},delayTime:{},connect:n=>n,start:noop,stop:noop});
const run={document:{getElementById:element,createElement:element,querySelector:element,querySelectorAll:()=>[],addEventListener:noop},
 window:{addEventListener:noop,AudioContext:class{currentTime=0;createGain=node;createBufferSource=node;createDelay=node;createBiquadFilter=node}},Image:Picture,fetch:()=>new Promise(noop),
 matchMedia:()=>({matches:false}),addEventListener:noop,requestAnimationFrame:noop,
 performance:{now:()=>1000*run.t},innerWidth:1100,innerHeight:800,t:0,assert};
runInNewContext(code+`
assert.equal(acts.length,6);
for (const act of acts) {
 assert.equal(act.frames.at(-1)[0],act.length);
 let start=0;
 for(const [end,frame] of act.frames){
  assert.ok(end>start);
  for(let s=start;s<end;s+=.025)render(s,frame,0,s);
  start=end;
 }
}
for(let p=0;p<4;p+=.025) render(p,0,0,-1);
buffer={};
for(let i=0;i<4;i++) {t=i*.08;begin('pointer');t+=.03;release('pointer')}
assert.equal(combo.length,3);
assert.equal(last.count,3);
assert.ok(last.end-last.start>.60);
t=4;begin('keyboard');t=5;release('keyboard');
assert.ok(Math.abs(last.end-5.21)<.001);
t=8;begin('keyboard');t=11.05;animate();
assert.equal(owner,null);assert.equal(last.end,11);
reset();
`,run);
assert.equal(stack,0);
assert.ok(draws>1000);
console.log('Passed all six routines, sprite bounds, tap cap, release, hold cap and 30-second audio checks.');
