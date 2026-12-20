const $ = id => document.getElementById(id);
const glyphs = {
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
 D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
 G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],
 J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
 M:[17,27,31,21,17,17,17],N:[17,25,29,21,23,19,17],O:[14,17,17,17,17,17,14],
 P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],
 S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
 V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],
 0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[30,1,1,14,1,1,30],
 4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],
 7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],
 '.':[0,0,0,0,0,0,4],'/':[1,1,2,4,8,16,16],'*':[4,4,31,14,14,27,17]
};
function lettering(canvas,phrase,color='#fff',bold=1){
 if(canvas.dataset.last===phrase)return;
 canvas.dataset.last=phrase;
 const c=canvas.getContext('2d');
 canvas.width=[...phrase].reduce((w,l)=>w+(l===' '?9:14),-3+bold);canvas.height=14;
 let x=0;
 for(const l of phrase){
  c.fillStyle=l==='*'?'#ffda36':color;
  glyphs[l]?.forEach((row,y)=>{for(let i=0;i<5;i++)if(row&(16>>i))c.fillRect(x+i*2,y*2,2+bold,2)});
  x+=l===' '?9:14;
 }
}
for(const c of document.querySelectorAll('[data-type]')){
 const main=c.dataset.type!=='LIVE';
 lettering(c,c.dataset.type,main?'#140d26':'#fff',main?2:1);
}
function logo(){
 const canvas=$('logo'),c=canvas.getContext('2d');
 canvas.width=186;canvas.height=46;
 const face=document.createElement('canvas');face.width=186;face.height=46;
 const g=face.getContext('2d');
 function poly(points,x=0,cutout=false){
   if(!cutout)g.beginPath();
   points.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](x+a+7-b*.22,5+b));g.closePath();
 }
 poly([[0,0],[10,0],[11,19],[17,0],[26,0],[28,19],[33,0],[43,0],[33,31],[21,31],[19,16],[14,31],[2,31]],32);g.fill();
 for(const x of [75,106]){
   poly([[6,0],[24,0],[29,5],[29,26],[24,31],[5,31],[0,26],[0,5]],x);
   poly([[11,7],[18,7],[19,8],[19,23],[18,24],[11,24],[10,23],[10,8]],x,true);
   g.fill('evenodd');
 }
 poly([[0,0],[13,0],[10,21],[1,21]],138);g.fill();
 poly([[1,23],[10,23],[10,31],[1,31]],138);g.fill();
 const pixels=g.getImageData(0,0,186,46).data;
 const has=(x,y)=>pixels[(x+y*186)*4+3]>124;
 function brick(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
 for(let j=0;j<2;j++){
  c.save();if(j){c.translate(186,0);c.scale(-1,1)}
  for(let i=0;i<3;i++){
   let x=i*6,y=13+i*7;
   brick(x,y,39-x,6,'#070423');brick(x+1,y,38-x,4,'#ff2338');brick(x+1,y,38-x,1,'#ffb591');
  }
  c.restore();
 }
 const gold=['#fffff7','#fffdd4','#fffca4','#fff589','#ffed75','#ffe360','#ffdf4c','#ffd730','#ffd024','#ffca0a','#ffc306','#ffba05','#ffb400','#ffac00','#fff258','#fffca6','#ffea4b','#ffdf29','#ffda1a','#ffd20a','#ffc600','#ffbe00','#ffb000','#ffa300','#ff9500','#ff8501','#ff7900','#ff6f00','#ff6900','#ff6600','#ff6000'];
 for(const [dx,dy,r,color] of [[-2,4,4,'#050320'],[0,0,4,'#050320'],[-2,4,2,'#9e0023'],[-1,2,2,'#ff2435'],[0,0,2,'#482034'],[0,0,1,'#fff8c1'],[0,0,0,null]]){
  for(let y=4;y<37;y++)for(let x=29;x<161;x++)if(has(x,y)){
   let shade=gold[y-5];
   if(!has(x,y-1)||!has(x-1,y))shade='#fffde8';
   else if(!has(x,y+1)||!has(x+1,y))shade='#c94400';
   else if(!has(x-2,y)||!has(x,y-2))shade='#fff49a';
   brick(x+dx-r,y+dy-r,2*r+1,2*r+1,color||shade);
  }
 }
}
logo();
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const arena=document.querySelector('.arena');
const hero=$('hero'),h=hero.getContext('2d'),lights=$('lights'),fx=lights.getContext('2d');
const sprite=new Image();sprite.src='flair.png';
const watch=new Image();watch.src='watch.png';
hero.width=2100;hero.height=680;
h.translate(700,0);
const sheetList=[sprite,watch,...['aviators.png','ring.png','arms.png','links.png','hair.png','flex.png','valets.png','teal.png','pink.png','trio.png','shoulderA.png','shoulderB.png','turns.png','breath.png','robe.png','reaction.png','comb.png'].map(path=>{
 const im=new Image();im.src=path;return im;
})];
const crops=[[7,4,621,611],[643,4,586,611],[4,632,603,608],[608,628,646,612],
 [9,4,610,611],[638,4,600,611],[9,630,609,614],[629,626,624,618],
 [2,5,623,610],[638,5,614,610],[3,633,621,611],[631,633,622,611],
 [9,6,605,609],[635,6,590,609],[11,634,604,610],[635,634,610,610],
 [0,24,650,532],[682,24,524,532],[10,605,620,594],[554,605,700,608],
 [25,6,575,608],[630,6,613,608],[6,632,613,609],[623,632,621,609],
 [9,4,617,611],[629,4,625,611],[10,626,615,615],[626,628,628,613],
 [6,3,613,613],[633,3,615,613],[6,632,613,610],[633,632,615,610],
 [4,5,626,610],[632,5,622,610],[5,632,625,610],[632,632,622,610],
 [24,4,587,614],[644,4,593,614],[19,632,597,615],[634,632,616,615],
 [9,5,611,610],[642,5,599,610],[0,631,620,611],[621,631,633,611],
 [8,4,616,610],[626,4,628,610],[8,628,616,613],[626,628,628,613]];
// A single resting drawing keeps every facial feature and the belt registered.
// Only the front of the rib cage and the lapels move. Cache the small patch
// at 32 depths rather than processing the full portrait in the render loop.
function breathDepth(t){
 const cycle=t%4.55;
 const u=cycle<1.75?cycle/1.75:Math.max(0,1-(cycle-1.75)/2.55);
 return Math.round(32*u*u*(3-2*u));
}
const chest={x:159,y:206,w:290,h:250};
function ribMotion(x,y){
 const dx=(x-302)/135,dy=(y-321)/108;
 const surface=Math.max(0,1-dx*dx-dy*dy);
 const depth=surface*surface;
 // Lifting the sternum also carries the two lapels slightly outwards.
 return [3.7*dx*depth, -3.8*depth];
}
const restFrames=[];
let basePatch,offsets;
function chestFrame(index){
 if(restFrames[index])return restFrames[index];
 const {x,y,w,h:height}=chest;
 const patch=document.createElement('canvas');
 patch.width=w;patch.height=height;
 const c=patch.getContext('2d');
 if(!basePatch){
  c.drawImage(sprite,crops[0][0]+x,crops[0][1]+y,w,height,0,0,w,height);
  basePatch=c.getImageData(0,0,w,height);
  offsets=[];
  for(let v=0;v<height;v++)for(let u=0;u<w;u++){
   const [dx,dy]=ribMotion(x+u,y+v);
   if(dx||dy)offsets.push({u,v,dx,dy});
  }
 }
 const src=basePatch.data,frame=c.createImageData(w,height);
 const amount=index/32;
 // Subpixel sampling makes the few pixels of travel continuous. The
 // transparent border leaves everything outside the chest untouched.
 for(const {u,v,dx,dy} of offsets){
  const a=u-dx*amount,b=v-dy*amount;
  const left=Math.floor(a),top=Math.floor(b),fx=a-left,fy=b-top;
  const pos=(v*w+u)*4,origin=(top*w+left)*4;
  for(let ch=0;ch<4;ch++){
   const i=origin+ch,j=i+w*4;
   frame.data[pos+ch]=(1-fy)*(src[i]*(1-fx)+src[i+4]*fx)+fy*(src[j]*(1-fx)+src[j+4]*fx);
  }
 }
 c.putImageData(frame,0,0);
 return restFrames[index]=patch;
}
let mx=0,my=0;
window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5}});
function resize(){
 lights.height=420;lights.width=Math.round(420*innerWidth/innerHeight);
}
addEventListener('resize',resize);resize();
function star(ctx,x,y,r){
 x=Math.round(x);y=Math.round(y);r=Math.round(r);if(r<=0)return;
 ctx.fillStyle='#a3daff88';ctx.fillRect(x-r,y-1,r*2+1,3);ctx.fillRect(x-1,y-r,3,r*2+1);
 ctx.fillStyle='#fff';ctx.fillRect(x-r,y,r*2+1,1);ctx.fillRect(x,y-r,1,2*r+1);
 for(let i=1;i<=r*.35;i++)ctx.fillRect(x-i,y-Math.floor(r*.35)+i,i*2+1,2*(Math.floor(r*.35)-i)+1);
}
const tau=Math.PI*2;
function render(t,pose,kick,phase){
 const still=motion.matches;
 const a=still?0:(t%12)/12*tau, w=lights.width;
 fx.clearRect(0,0,w,420);
 const dx=still?0:Math.round(4*Math.sin(a)+mx*14),dy=still?0:Math.round(2*Math.cos(2*a)+my*6);
 arena.style.setProperty('--pan',-dx+'px');arena.style.setProperty('--tilt',-dy+'px');
 if(!still){
  fx.globalCompositeOperation='lighter';
  for(const side of [0,1]){
   fx.save();if(side){fx.translate(w,0);fx.scale(-1,1)}
   const x=w*.13,y=60,b=w*(.29+.14*Math.sin(a*2+side));
   const beam=fx.createLinearGradient(0,60,0,350);beam.addColorStop(0,'#399bff30');beam.addColorStop(1,'#0439ff00');
   fx.fillStyle=beam;fx.beginPath();fx.moveTo(x,y);fx.lineTo(b-w*.1,365);fx.lineTo(b+w*.12,365);fx.lineTo(x+10,y);fx.fill();fx.restore();
  }
  for(let i=0;i<64;i++){
   const p=(t%12/12*(i%3+2)+i*.618034)%1;
   if(p<.045)star(fx,w*((i*.3416+.18)%1),172+((i*59)%156),Math.sin(p/.045*Math.PI)*(i%6+3));
  }
  if(kick>0){
   fx.fillStyle='rgba(90,152,255,'+kick*.21+')';fx.fillRect(0,0,w,420);
  }
  fx.globalCompositeOperation='source-over';
 }
 if(!sprite.naturalWidth)return;
 const sheetId=pose<32?pose>>2:15+((pose-32)>>2);
 if(!sheetList[sheetId].naturalWidth)pose=0;
 h.clearRect(-700,0,2100,680);
 h.save();h.imageSmoothingEnabled=false;
 if(pose>=16&&pose<=19){
  if(sheetList.slice(8,15).every(im=>im.complete&&im.naturalWidth)){
   entrance(phase);h.restore();return;
  }
  pose=0;
 }
 const [sx,sy,sw,sh]=crops[pose];
 const x=Math.round(350-sw/2);
 const y=47-Math.round(kick*7);
 const sheet=pose===0?sprite:sheetList[sheetId];
 h.drawImage(sheet,sx,sy,sw,sh,x,y,sw,sh);
 if(!still){
  if(pose===0){
   const index=breathDepth(t);
   if(index)h.drawImage(chestFrame(index),x+chest.x,y+chest.y);
  }
  const gems=[[[180,266],[466,280],[99,444],[386,366],[511,423],[245,308],[138,325],[334,451]],[[196,266],[408,266],[114,379],[343,355],[488,389],[226,304],[131,314],[347,446]],[[195,280],[416,276],[91,430],[367,356],[520,447],[234,336],[118,350],[400,442]],[[204,260],[431,270],[93,335],[374,378],[553,362],[241,330],[154,334],[434,413]]];
  if(pose>=5&&pose<=7){
   const [gx,gy]=[[402,318],[407,317],[430,318]][pose-5];
   star(h,x+gx,y+gy,Math.max(0,Math.sin(a*16))*23);
  }
  if(pose===22||pose===23){
   const off=phase-.86;
   for(let k=0;k<4;k++){
    const tick=(off-k*.31)%1.24;
    if(tick>0&&tick<.27) star(h,x+[265,283,329,370][k],y+[273,319,329,298][k],12*Math.sin(tick/.27*Math.PI));
   }
  }
  if(pose>=13&&pose<=15)keys(phase,pose,x,y);
  if(pose>=10&&pose<=15)star(h,x+326,y+(pose===11?78:134),17*Math.max(0,Math.cos(t*6)));
  (gems[pose]||gems[0].slice(0,3)).forEach(([gx,gy],i)=>{
   const p=(t%12/3+i*.376)%1;
   if(p<.17)star(h,x+gx,y+gy,(11+5*(i%2))*Math.sin(p/.17*Math.PI));
  });
 }
 h.restore();
}
