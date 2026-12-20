const woo=$('woo'), sound=$('sound');
const now=()=>performance.now()/1000;
const HOLD=.235, MAX=3, GAP=.325, TAIL=.21;
let ctx,master,presence,buffer,enabled=true,owner=null,last=null,combo=[],pressedAt=0;
const sample=fetch('shout.mp3?v=11').then(r=>r.arrayBuffer()).catch(()=>null);
const ambience=fetch('stadium.wav').then(r=>r.arrayBuffer()).catch(()=>null);
let crowdLevel;
function crowdVolume(value,time=.22){
 if(!crowdLevel)return;
 const clock=ctx.currentTime;
 crowdLevel.gain.cancelScheduledValues(clock);
 crowdLevel.gain.setTargetAtTime(value,clock,time);
}
function init(){
 if(!ctx){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  master=ctx.createGain();master.gain.value=enabled?.78:0;master.connect(ctx.destination);
  // Keep the lead dry and centered. Two quiet arena reflections add width.
  presence=ctx.createBiquadFilter();
  presence.type='peaking';presence.frequency.value=2450;
  presence.Q.value=.78;presence.gain.value=1.9;
  presence.connect(master);
  for(const [ms,volume,pan] of [[74,.108,-.63],[128,.065,.61]]){
   const delay=ctx.createDelay(),wall=ctx.createBiquadFilter(),level=ctx.createGain();
   delay.delayTime.value=ms/1000;
   wall.type='lowpass';wall.frequency.value=3150;level.gain.value=volume;
   presence.connect(delay).connect(wall).connect(level);
   if(ctx.createStereoPanner){
    const position=ctx.createStereoPanner();position.pan.value=pan;
    level.connect(position).connect(master);
   }else level.connect(master);
  }
  sample.then(b=>b&&ctx.decodeAudioData(b)).then(value=>{buffer=value;combo.forEach(play)}).catch(()=>{$('announce').textContent='Sound unavailable'});
  crowdLevel=ctx.createGain();crowdLevel.gain.value=0;crowdLevel.connect(master);
  ambience.then(b=>b&&ctx.decodeAudioData(b)).then(track=>{
   if(!track)return;
   const crowd=ctx.createBufferSource();
   crowd.buffer=track;crowd.loop=true;crowd.connect(crowdLevel);crowd.start();
   if(!document.hidden)crowdVolume(.145,.38);
  }).catch(()=>{});
 }
 if(ctx.state==='suspended')ctx.resume();
}
function play(note){
 if(!buffer||note.source||note.end<=now())return;
 const offset=note.count-1;
 const when=ctx.currentTime+Math.max(0,note.start-now());
 crowdVolume(.078,.045);
 const out=ctx.createGain(),accent=ctx.createGain();
 accent.gain.setValueAtTime(1.09,when);
 accent.gain.linearRampToValueAtTime(1,when+.24);
 out.connect(accent).connect(presence);
 note.level=out.gain;note.when=when;note.source=[];
 for(const long of [false,true]){
  const v=ctx.createBufferSource(),gain=ctx.createGain();
  v.buffer=buffer;v.connect(gain).connect(out);
  gain.gain.value=long?0:1;
  gain.gain.setValueAtTime(long?0:1,when+.24);
  gain.gain.linearRampToValueAtTime(long?1:0,when+.285);
  if(!long)note.attack=gain.gain;else note.sustain=gain.gain;
  v.start(when,long?3:offset, long?3:.65);
  note.source.push(v);
 }
 envelope(note);
}
function envelope(note){
 if(!note.source)return;
 if(note.tap){
  note.sustain.cancelScheduledValues(note.when);
  note.sustain.setValueAtTime(0,note.when);
  note.attack.cancelScheduledValues(note.when);
  note.attack.setValueAtTime(1,note.when);
 }
 const end=Math.max(note.when+.02,ctx.currentTime+.015,ctx.currentTime+note.end-now());
 const fade=Math.max(note.when,ctx.currentTime,end-(note.tap?.048:TAIL));
 const initial=fade<=ctx.currentTime?note.level.value:1;
 note.level.cancelScheduledValues(fade);
 note.level.setValueAtTime(initial,fade);
 // A smooth release reaches silence with zero slope, including at the hold cap.
 for(let i=1;i<=24;i++){
  const f=i/24;
  note.level.linearRampToValueAtTime(initial*(1-f*f*(3-2*f))**1.45,fade+(end-fade)*f);
 }
 for(const v of note.source)v.stop(end+.005);
 crowdLevel.gain.cancelScheduledValues(end-.01);
 crowdLevel.gain.setTargetAtTime(.204,end,.12);
 crowdLevel.gain.setTargetAtTime(.145,end+.44,.42);
}
function begin(id){
 if(owner!==null)return;
 init();
 const t=now();
 const chain=last&&!last.held&&t-last.press<.49&&last.end>t;
 if(chain&&last.count===MAX)return;
 let start=t,count=1;
 if(chain){start=Math.max(t,last.start+GAP);count=last.count+1}
 else combo=[];
 if(last&&last.end>t){
   last.end=Math.max(t+.025,start-.02);
   envelope(last);
 }
 owner=id;pressedAt=t;woo.classList.add('down');
 last={press:t,start,count,end:start+MAX,held:false};
 combo.push(last);play(last);
}
function release(id,cancel=false){
 if(owner!==id||!last)return;
 const t=now(),elapsed=t-pressedAt;
 last.held=elapsed>=HOLD;last.tap=!last.held;
 const duration=cancel?.035:last.held?Math.min(MAX,elapsed+TAIL):[.427,.452,.626][last.count-1];
 last.end=Math.min(last.start+MAX,Math.max(t+.035,last.start+duration));
 if(cancel||!last.held||elapsed<MAX-TAIL)envelope(last);
 if(!cancel)$('announce').textContent='Woo!';
 owner=null;woo.classList.remove('down');
}
woo.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return;
 woo.setPointerCapture(e.pointerId);begin(e.pointerId);
});
woo.addEventListener('pointerup',e=>release(e.pointerId));
for(const event of ['pointercancel','lostpointercapture'])woo.addEventListener(event,e=>release(e.pointerId,true));
woo.addEventListener('contextmenu',e=>e.preventDefault());
woo.addEventListener('click',e=>{if(e.detail===0&&owner===null){begin('assist');release('assist')}});
function key(e){
 if(e.altKey||e.ctrlKey||e.metaKey||e.target===sound)return;
 if(e.code==='Space'||e.key==='Enter'){
   e.preventDefault();
   if(e.type==='keyup')release('key');else if(!e.repeat)begin('key');
 }
}
addEventListener('keydown',key);addEventListener('keyup',key);
function reset(){
 if(owner!==null)release(owner,true);
 for(const n of combo)if(n.source)n.source.forEach(v=>v.stop());
 combo=[];last=null;
}
addEventListener('blur',reset);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){reset();crowdVolume(0,.035)}
 else {init();crowdVolume(.145)}
});
if(!document.hidden)init();
addEventListener('pointerdown',init,{once:true,capture:true});
sound.addEventListener('click',e=>{
 enabled=!enabled;init();
 master.gain.setTargetAtTime(enabled?.78:0,ctx.currentTime,.012);
 sound.setAttribute('aria-pressed',String(enabled));
 sound.title=enabled?'Mute sound':'Turn sound on';
 if(e.detail)sound.blur();
});
// Props are separated by long, uninterrupted resting poses.
const acts=[
 {length:10.45,frames:[[.08,40],[.18,1],[.31,43],[10.03,16],[10.16,43],[10.3,1],[10.45,40]]},
 {length:3.03,frames:[[.1,40],[.22,36],[.51,28],[.76,29],[.9,28],[1.14,30],[1.31,28],[1.51,29],[1.7,30],[1.92,29],[2.04,28],[2.47,31],[2.8,28],[2.93,36],[3.03,40]]},
 {length:3.85,frames:[[.1,40],[.25,36],[.37,37],[.53,20],[.72,21],[.91,38],[1.96,22],[2.73,23],[3.03,22],[3.17,38],[3.32,21],[3.48,37],[3.72,39],[3.85,36]]},
 {length:2.26,frames:[[.1,40],[.24,44],[.38,24],[.52,45],[.76,25],[1.02,26],[1.24,46],[1.61,27],[1.9,47],[2.02,24],[2.16,44],[2.26,40]]},
 {length:5.74,frames:[[.26,8],[.43,9],[.54,10],[1.14,11],[1.64,10],[2.14,12],[2.4,13],[2.85,14],[4.2,15],[4.65,14],[4.87,13],[5.19,12],[5.35,10],[5.52,9],[5.74,8]]},
 {length:3.54,frames:[[.26,4],[.87,5],[1.79,6],[2.57,7],[3.07,6],[3.36,5],[3.54,4]]}
];
let actIndex=0, nextAct=now()+4.5;
let prev=-1;
function animate(){
 requestAnimationFrame(animate);
 const t=now();
 if(t-prev<1/42)return;prev=t;
 if(owner!==null&&t-pressedAt>=MAX)release(owner);
 const active=combo.find(n=>n.start<=t&&n.end>t);

 let pose=0,kick=0;
 let phase=t-nextAct;
 if(phase>=acts[actIndex].length){
  actIndex=(actIndex+1)%acts.length;nextAct=t+10;phase=-10;
 }
 if(active){
  if(phase>=0)actIndex=(actIndex+1)%acts.length;
  nextAct=Math.max(nextAct,t+6);phase=-6;
  const age=t-active.start;
  pose=age<.034?40:age<.085?41:age<.147?2:age<.21?42:3;
  kick=Math.max(0,1-age/.23);
 }else if(last&&t<last.end+.25){
  const since=t-last.end;
  // Bring the arms in through the closed-mouth poses. Frame 43 belongs
  // to the entrance and has a completely different expression.
  pose=since<.12?1:40;
 }
 else if(!motion.matches&&phase>=0){
  pose=acts[actIndex].frames.find(([end])=>phase<end)[1];
 }
 render(t,pose,kick,phase);
 if(!motion.matches)$('logo').style.transform='scale('+(1+kick*.075+.012*Math.sin(t*tau/3))+')';
}
animate();
