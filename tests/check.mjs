// Run the actual drawing and input functions against deterministic clock,
// audio, and canvas doubles. Use poses.html for visual review in a browser.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL('../docs/'+p,import.meta.url));
const code=['art.js','moves.js','game.js'].map(f=>read(f).toString()).join('\n');
const wave=read('stadium.wav');
assert.equal(wave.toString('ascii',0,4),'RIFF');
assert.equal(wave.readUInt32LE(wave.indexOf('data')+4)/wave.readUInt32LE(28),30);
let stack=0,draws=0;
const ctx={
 getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
 createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
 createLinearGradient:()=>({addColorStop(){}}),
 save(){stack++},restore(){assert.ok(stack-- > 0)},
 drawImage(image,x,y,w,h,...rest){
  assert.ok([x,y].every(Number.isFinite));
  if(w===undefined){
   assert.equal(image.width,290);assert.equal(image.height,250);
   assert.ok(y>235&&y+image.height<530);
   return;
  }
  assert.ok([w,h,...rest].every(Number.isFinite));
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
for(let p=0;p<9.1;p+=.025) render(p,0,0,-1);
assert.equal(restFrames.filter(Boolean).length,32);
assert.ok(offsets.every(o=>Math.abs(o.dx)<1.1&&Math.abs(o.dy)<4));
assert.ok(offsets.every(o=>o.v+chest.y>200&&o.v+chest.y<440));
const originalRender=render;
const poses=[];
render=(...args)=>{poses.push(args[1]);originalRender(...args)};
function checkRelease(end){
 poses.length=0;
 for(const offset of [.08,.11,.15,.21,.28]){t=end+offset;animate()}
 assert.equal(poses.join(','),'1,1,40,40,0');
}
function playThrough(from,to){
 poses.length=0;
 for(t=from;t<to;t+=1/60)animate();
 assert.ok(poses.includes(3));
 assert.ok(!poses.includes(43));
}
buffer={};
for(let i=0;i<4;i++) {t=i*.08;begin('pointer');t+=.03;release('pointer')}
assert.equal(combo.length,3);
assert.equal(last.count,3);
assert.ok(last.end-last.start>.60);
playThrough(t,last.end);
checkRelease(last.end);
t=4;begin('keyboard');playThrough(4,5);t=5;release('keyboard');
assert.ok(Math.abs(last.end-5.21)<.001);
checkRelease(last.end);
t=8;begin('keyboard');playThrough(8,11);t=11.05;animate();
assert.equal(owner,null);assert.equal(last.end,11);
checkRelease(last.end);
reset();
`,run);
assert.equal(stack,0);
assert.ok(draws>1000);
console.log('Passed six routines, sprite bounds, breathing range, tap and hold recovery, input caps and 30-second crowd checks.');
