const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
// Each stride passes through contact, passing and opposite contact frames.
const walkFrames=[
 [[53,3,558,611,275],[655,3,485,611,242],[62,628,490,615,264],[650,628,604,615,248]],
 [[44,3,537,611,300],[692,3,452,611,228],[49,628,536,615,252],[619,628,592,615,323]]
];
const faceOut=[[691,0,440,612,230],[749,628,439,611,215]];
function walk(t,i,leaving,width){
 const side=i===0?-1:1;
 const time=t-i*.064;
 const progress=leaving?ease((time-5.99)/1.69):1-ease((time-.23)/1.63);
 const turning=leaving&&time<6.28;
 const reaching=!leaving&&time>1.55;
 const stride=Math.max(0,leaving?time-6.26:time-.24);
 const frame=reaching?3:[0,1,2,1][Math.floor(stride*7.5)%4];
 const [x,y,w,height,c]=turning?faceOut[i]:walkFrames[i][frame];
 const source=sheetList[turning?8:9+i];
 const weight=(turning||reaching)?0:Math.sin(stride*7.5*Math.PI+1.5)*8;
 const pivot=turning?310:reaching?300:345;
 const dist=pivot+progress*(Math.min(1050,width/2+295)-pivot);
 h.save();
 h.translate(Math.round(350+side*dist),Math.round(104+weight));
 const size=turning?.895:.87;
 h.scale(leaving&&!turning?-size:size,size);
 h.drawImage(source,x,y,w,height,-c,0,w,height);
 h.restore();
}
function groupPortrait(t){
 const frame=t<2.59?0:t<3.59?1:t<4.58?2:t<5.13?1:3;
 const [x,y,w,center]=[[0,4,765,385],[773,4,762,376],[0,518,730,386],[728,518,808,418]][frame];
 h.drawImage(sheetList[11],x,y,w,496,350-center*1.2,54,w*1.2,595);
 if(frame===1||frame===2){
  const a=(t-2.59)*3.2;
  star(h,142,369,Math.max(0,Math.cos(a))*13);
  star(h,562,354,Math.max(0,-Math.cos(a))*16);
 }
}
// Registered animation cells: a neutral, two intermediate rotations,
// two extremes, and a neutral follow-through. No image deformation.
const shoulderFrames=[
 [[12,0,0,325],[14,0,0,325],[12,627,0,318],[12,0,625,324],[14,627,0,311],[12,627,625,319,true]],
 [[13,0,0,321],[14,0,627,320],[13,627,0,314],[13,0,628,321],[14,627,627,311],[13,627,628,316]]
];
function shoulderDance(t,i){
 const phase=Math.max(0,t-.12-i*.06);
 const beats=[0,1,2,1,3,4,5,4];
 const steps=Math.min(32,Math.floor(phase*16));
 const current=beats[steps%8];
 const [sheet,x,y,hip,reverse]=shoulderFrames[i][current];
 const dir=i?1:-1;
 h.save();
 h.translate(350+dir*303,105);
 const scale=.85;
 h.scale((reverse?-1:1)*scale,scale);
 h.drawImage(sheetList[sheet],x,y,625,620,-hip,0,625,620);
 h.restore();
}
function entrance(time){
 const t=time<1.94?time:Math.max(1.94,time-2.33);
 const span=innerWidth*2100/hero.offsetWidth;
 const scale=1-(1-Math.min(1,span/940))*ease((t-.18)/1.22)*ease((7.9-t)/1.4);
 h.translate(350*(1-scale),602*(1-scale));h.scale(scale,scale);
 if(t>=2.1&&t<5.62){groupPortrait(t);return}
 if(time>=1.94&&time<4.27){
  h.drawImage(sheetList[4],10,605,620,434,40,50,620,434);
  h.drawImage(sheetList[4],120,1039,390,160,150,484,390,160);
  shoulderDance(time-1.94,0);shoulderDance(time-1.94,1);
  return;
 }
 const leaving=t>=5.62;
 const tap=clamp(1-Math.abs(t-5.91)/.24);
 const width=span/scale;
 if(leaving)for(let i=0;i<2;i++)walk(t,i,true,width);
 if(t>=5.62&&t<6.39){
  // The left edge of this cel shares a column with the preceding pose.
  // Clip to its silhouette above the wrist, then lower both hands.
  h.save();
  h.translate(15,31);
  const drop=49*ease(tap);
  for(let r=0;r<608;r+=4){
   const lead=r<410?83:0;
   const at=v=>Math.round(v-(85-drop)*ease((v-240)/296));
   h.drawImage(sheetList[4],554+lead,605+r,700-lead,4,lead,at(r),700-lead,at(r+4)-at(r));
  }
  // Continue the central robe below the moving wrists.
  h.drawImage(sheetList[4],801,1102,259,98,247,497-85+drop,259,112+85-drop);
  h.restore();
  if(tap>.52)for(const side of [-1,1])star(h,350+side*304,493,18*Math.sin((tap-.52)*6.5));
 }else{
  const reach=t<1.75||t>6.5;
  const [u,v,w,d]=crops[reach?16:17];
  h.drawImage(sheetList[4],u,v,w,d,350-w*.55,49,w*1.1,608);
 }
 if(!leaving)for(let i=0;i<2;i++)walk(t,i,false,width);
}
function keys(t,pose,x,y){
 const [px,py]=[[389,430],[416,240],[423,185]][pose-13];

 const clock=t-2.13;
 const swing=.56*Math.cos(10.4*clock)*Math.exp(-.46*clock);
 h.save();
 h.translate(x+px,y+py);
 h.scale(2,2);
 const box=(x,y,w,height,c)=>{h.fillStyle=c;h.fillRect(x,y,w,height)};
 const ink='#100f24',gold='#ffbc1a',shine='#fff2a7',silver='#dae9ff';
 h.save();
 h.rotate(swing-.43);
 box(-3,0,7,12,ink);box(-1,1,3,10,silver);
 box(-9,9,18,18,ink);box(-7,7,14,22,ink);box(-6,10,12,15,'#464768');
 box(-4,12,8,10,'#111528');box(-3,14,6,2,silver);
 box(-4,28,8,31,ink);box(-3,28,6,29,silver);box(-2,28,2,27,'#777da0');
 for(const i of [32,39,42,49]) box(1,i,3,3,ink);
 h.restore();
 // A leather crest fob and the ignition key swing independently on the ring.
 h.rotate(swing+.14);
 box(-3,-2,7,17,ink);box(-1,-1,3,14,gold);box(-1,0,1,10,shine);
 box(-14,14,28,30,ink);box(-11,10,22,38,ink);box(-8,46,16,4,ink);
 box(-11,15,22,27,'#553826');box(-9,12,18,33,'#392124');
 for(let j=0;j<25;j++){
  const width=j<14?11:Math.round(11-(j-14)*.92);
  box(-width,16+j,2*width,1,j<2?shine:gold);
  if(j>4&&j<22){
   const inner=width-2;
   box(-inner,16+j,2*inner,1,ink);
   box(j%6<3?-inner:0,16+j,inner,1,j<13?'#ee202b':'#eb5222');
  }
 }
 for(let i=-8;i<9;i+=3)box(i,18,2,2,ink);
 box(-5,23,10,11,gold);box(-3,27,6,3,ink);box(1,24,3,4,ink);
 box(-4,26,2,2,ink);box(-2,29,1,3,ink);box(2,29,1,3,ink);
 star(h,8,18,Math.max(0,Math.cos(clock*8))*8);
 h.restore();
}
