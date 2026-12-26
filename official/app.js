'use strict';
const $=s=>document.querySelector(s),root=document.documentElement,sky=$('#sky'),g=sky.getContext('2d');
const dialog=$('dialog'),panel=$('#panel'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const features=[
 ['study','單詞推送','Vocabulario','rings',7.3,'從一聲 hola 開始。選好課本或程度，每天學一組新詞。先聽發音、讀例句，再揭開意思。還記不熟的詞，隔幾張卡就會再遇見。'],
 ['sky','星空字典','Diccionario','rock',6.1,'學過的詞會變成星星。拖動星空，放大看看星星背後的單詞。想直接查詞，也可以輸入西班牙文、中文或動詞變位。'],
 ['review','釋義複習','Repaso','cloud',6.5,'看到 comer，還記得它是甚麼意思嗎？從四個選項中找出答案。選錯的詞會稍後再出現，答對才計入進度。'],
 ['verb','動詞變位','Verbos','bands',8.2,'從 viajar 到 viajo、viajas，逐個人稱聽發音、看音標。切換時態，或把兩組變位並排比較，找出詞尾的變化。'],
 ['listen','聽寫練習','Dictado','ice',5.1,'用詞本裡的單詞練聽力。先只聽發音，約一秒後再看原詞和釋義。拖動下方的小圓點，就能重聽想練的詞。']
];
const planets=features.map(([id,title,es,kind,size],i)=>{
 const node=document.createElement('button');node.className='planet '+kind;node.style.setProperty('--s',size);
 node.innerHTML='<span class="label">'+title+'<small lang="es">'+es+'</small></span>';
 node.setAttribute('aria-haspopup','dialog');node.onclick=()=>show(i);$('#system').append(node);
 node.onpointerenter=()=>{node.hot=true;render()};
 node.onpointerleave=()=>{node.hot=false;render()};
 return node
});
function show(index){
 const get=index===undefined;
 dialog.classList.toggle('get',get);
 if(get){
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
  panel.innerHTML='<span class="sun">'+icon('android')+'</span><h2 id="heading">下載 HolaPickle</h2><p>Android 版 10.7 · APK · 229 MB<br>支援 Android 8.0 或以上版本</p>'+
   (apple?'':'<button class="cta" id="apk">'+icon('download')+'下載 Android 版</button>')+
   '<div id="status" role="status"></div><p class="note">目前僅提供 Android 版。<br>iPhone 和 iPad 暫無可下載的版本。</p>';
  if(!apple){$('#apk').onclick=download;syncDownload()}
 }else{
  const [id,title,es,,,desc]=features[index];
  panel.innerHTML='<img src="assets/'+id+'.png" alt="HolaPickle '+title+'介面"><div><small lang="es">'+es+'</small><h2 id="heading">'+title+'</h2><p>'+desc+'</p><button class="cta">'+icon('download')+'下載 HolaPickle</button></div>';
  panel.querySelector('button').onclick=()=>show()
 }
 if(!dialog.open)dialog.showModal();else $('#close').focus();
 dialog.scrollTop=0
}
$('#star').onclick=()=>show();$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
let progress='',busy=false,readyURL='';
function syncDownload(){
 const b=$('#apk');if(!b)return;
 b.disabled=busy;b.innerHTML=icon('download')+(busy?'正在下載…':readyURL?'儲存 APK':'下載 Android 版');
 $('#status').textContent=progress
}
async function download(){
 if(busy)return;
 if(!readyURL&&apk.direct)readyURL=apk.direct;
 if(!readyURL){
  busy=true;
  try{
   const blobs=[];
   for(const [file,hash] of apk.chunks){
    progress='已下載 '+Math.round(100*blobs.length/apk.chunks.length)+'%';syncDownload();
    const r=await fetch(file);if(!r.ok)throw Error('network');
    const bytes=await r.arrayBuffer(),digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    if(Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('')!==hash)throw Error('integrity');
    blobs.push(new Blob([bytes]))
   }
   const file=new Blob(blobs,{type:'application/vnd.android.package-archive'});
   if(file.size!==apk.size)throw Error('size');
   readyURL=URL.createObjectURL(file);progress='下載完成。如未自動儲存，請按「儲存 APK」。'
  }catch{progress='下載未完成，請檢查網絡連線後重試。';return}
  finally{busy=false;syncDownload()}
 }
 const link=document.createElement('a');link.download=apk.release;link.href=readyURL;
 document.body.append(link);link.click();link.remove()
}
function control(id,label,symbol){
 const b=$(id);b.title=label;b.setAttribute('aria-label',label);b.firstChild.firstChild.setAttribute('href','#'+symbol)
}
let night=root.classList.contains('night'),paused=reduce.matches;
function appearance(){
 root.classList.toggle('night',night);root.classList.toggle('paused',paused);
 $('meta[name=theme-color]').content=night?'#050506':'#ffffff';
 control('#theme',night?'切換至淺色模式':'切換至深色模式',night?'day':'moon');
 control('#motion',paused?'播放星空':'暫停星空',paused?'play':'pause')
}
$('#theme').onclick=()=>{
 const change=()=>{night=!night;appearance();try{localStorage.hpNight=night?'1':'0'}catch{}render()};
 if(document.startViewTransition&&!reduce.matches)document.startViewTransition(change);else change()
};
$('#motion').onclick=()=>{paused=!paused;appearance();request()};
appearance();
let width,height,cx,cy,rx,ry,mobile,layout=[],t=0,frame=0,last=0,then=0;
let seed=233333;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const dots=Array.from({length:2600},(_,i)=>{
 const a=i*2.39996323+rand()*.21,r=Math.sqrt(.003+rand()*2.7),q=a+r*1.8;
 return {x:r*Math.cos(q),y:r*Math.sin(q)*.9,z:(rand()-.5)*.62,r:.29+rand()**4*1.08,phase:rand()*6.28}
});
const stars=[],links=[];
for(let i=0;i<220;i++){
 const a=i*2.39996323+rand()*.23,r=Math.sqrt(.04+1.32*rand()),x=r*Math.cos(a),y=r*Math.sin(a);
 const star={x,y,z:.21*Math.sin(i*7.78),r:1+rand()**3*2.17,phase:rand()*6.28,glint:i%12===0};
 let near=null,dist=.163;
 for(const p of stars){
  const d=Math.hypot(x-p.x,y-p.y);if(d<dist){near=p;dist=d}
 }
 if(near)links.push([star,near]);stars.push(star)
}
const cloud=Array.from({length:4300},(_,i)=>{
 const r=i%5?1.15*rand()**.75:.45*rand(),angle=2.094395*i+4*r+rand()+rand()-1;
 const z=(.036+.13*(1-r)+(i%5?0:.19))*(rand()+rand()+rand()-1.5);
 return {x:r*Math.cos(angle),y:r*Math.sin(angle),z,phase:rand()*6.28,r:.53+rand()**2*1.4}
});
function resize(){
 width=sky.clientWidth;height=sky.clientHeight;cx=width*.5;cy=height*.48;mobile=width/height<=.8;
 const dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(4000000/(width*height)));
 sky.width=Math.round(width*dpr);sky.height=Math.round(height*dpr);g.setTransform(dpr,0,0,dpr,0,0);
 rx=mobile?width*.46:Math.min(width*.435,height*.81);ry=Math.min(height*.32,rx*(mobile?1.6:.75));
 const places=mobile?[[.23,.27],[.724,.221],[.17,.625],[.814,.54],[.56,.744]]:null;
 const positions=[[-.48,-.59],[.42,-.74],[-.66,.38],[.665,.155],[.19,.78]];
 layout=planets.map((node,i)=>{
  const x=places?places[i][0]*width:cx+positions[i][0]*rx;
  const y=places?places[i][1]*height:cy+positions[i][1]*ry;
  const z=[-.165,.13,.19,-.125,.11][i],k=1-.21*z;
  return {x,y,r:node.offsetWidth*.39,l:node.lastChild.offsetWidth*.52,node,light:makeLight(i),
   anchor:{x:(x-cx)*k/(width*.57),y:(y-cy)*k/(height*.575),z,phase:i*1.8}}
 });
 layout.push({x:cx,y:cy,r:$('#star').offsetWidth*.75,l:$('#star .label').offsetWidth*.53});
 render()
}
function positionFeatures(project){
 if(fold)return;
 const fixed=layout[5],moving=layout.slice(0,5);
 for(const q of moving){project(q.anchor,true);q.tx=q.anchor.X;q.ty=q.anchor.Y}
 for(let n=0;n<8;n++)for(const q of moving){
  for(const v of layout){
   if(q===v)continue;
   const dx=q.tx-(v.tx??cx),dy=q.ty-(v.ty??cy);
   const ex=q.l+v.l+12,ey=v===fixed?(dy>0?fixed.r+80:fixed.r+48):58;
   const d=Math.hypot(dx/ex,dy/ey);
   if(d>=1)continue;
   const a=(1-d)*(v===fixed?1:.58)/Math.max(.001,d);
   q.tx+=dx*a;q.ty+=dy*a
  }
  q.tx=clamp(q.tx,44,width-44);q.ty=clamp(q.ty,Math.min(102,height*.18),height-Math.min(114,height*.2))
 }
 for(const q of moving){
  q.x=q.tx;q.y=q.ty;
  q.node.style.left=q.x+'px';q.node.style.top=q.y+'px'
 }
}
let view=new DOMMatrix(),zoom=1,reset=null;
function render(){
 if(!width)return;
 const ink=night?'#fafafa':'#101216';
 g.clearRect(0,0,width,height);
 const a=Math.cos(t*.004),b=Math.sin(t*.004),m=camera();
 const w=width*.57*zoom,h=height*.575*zoom;
 function project(p,anchor=false){
  const {x,y,z}=p,k=1/(1-(x*m.m13+y*m.m23+z*m.m33)*.21);
  const u=x*m.m11+y*m.m21+z*m.m31,v=x*m.m12+y*m.m22+z*m.m32;
  const X=p.X=cx+(u*a-v*b)*k*w+Math.sin(t*.5+p.phase)*2.6,Y=p.Y=cy+(u*b+v*a)*k*h+Math.cos(t*.41+p.phase)*3;
  if(anchor)return;
  const weight=fold?swirl(p,X,Y):1;
  if(!weight||X<0||X>width||Y<0||Y>height)return 0;
  // Only the viewport edge fades. Controls never mask a star or its links.
  const f=clamp(Math.min(Y,height-Y)/(height*.17),.12,1)*clamp(Math.min(X,width-X)/(width*.12),.12,1);
  return f*weight
 }
 positionFeatures(project);
 // Paint light first, then let every visible particle pass over it.
 const diameter=clamp(width*.1,94,160);
 for(const q of layout){
  if(!q.light)continue;
  const pose=fold&&q.node.pose;
  const scale=pose?pose.scale:q.node.hot?1.11:1;
  q.light(g,pose?pose.x:q.x,pose?pose.y:q.y,diameter*scale,pose?pose.angle:0)
 }
 const coreRadius=layout[5].r/1.5*(fold?.sunSize??1);
 paintSun(g,cx,cy,coreRadius,t,!!fold);
 const side=ease((.76-Math.abs(m.m33))/.66);
 if(side>.005){
  g.save();g.translate(cx,cy);g.scale(w,h);g.rotate(Math.atan2(m.m31,-m.m32)+t*.004);
  g.scale(1.16,.2+.64*Math.abs(m.m33));
  const haze=g.createRadialGradient(0,0,0,0,0,1);
  haze.addColorStop(0,ink);haze.addColorStop(.5,ink+'68');haze.addColorStop(1,ink+'00');
  g.globalAlpha=side*(night?.21:.13)*(1-clamp(fold?.power||0,0,1));
  g.fillStyle=haze;g.fillRect(-1,-1,2,2);g.restore();
  g.fillStyle=ink;
  for(const p of cloud){
   const f=project(p);if(!f)continue;
   const r=p.r*(mobile?.86:1.18);
   g.globalAlpha=side*f*(night?.57:.48);g.beginPath();g.arc(p.X,p.Y,r*.55,0,Math.PI*2);g.fill()
  }
 }
 g.fillStyle=g.strokeStyle=ink;
 for(const p of dots){
  const f=project(p);if(!f)continue;
  g.globalAlpha=f*(.4+.18*Math.sin(t*.92+p.phase));const r=p.r*(mobile?.85:1.19);
  g.beginPath();g.arc(p.X,p.Y,r*.7,0,Math.PI*2);g.fill();
  if(fold&&p.streak>.08){
   const sweep=.086*p.streak;
   g.globalAlpha*=.7;g.lineWidth=r*.72;g.beginPath();g.moveTo(p.X,p.Y);
   g.lineTo(p.X+(p.Y-cy)*sweep,p.Y-(p.X-cx)*sweep*.68);g.stroke()
  }
 }
 for(const p of stars)p.f=project(p);
 g.lineWidth=.74;g.beginPath();
 for(const [p,q] of links){
  if(p.f<.48||q.f<.48||(p.X-q.X)**2+(p.Y-q.Y)**2>Math.min(width*.19,154)**2)continue;
  g.moveTo(p.X,p.Y);g.lineTo(q.X,q.Y)
 }
 for(const q of layout.slice(0,5)){
  if(fold)break;
  let near=stars.filter(p=>p.f>.55&&Math.hypot(p.X-q.x,p.Y-q.y)<(mobile?74:132)&&p.Y<q.y+q.r);
  near.sort((a,b)=>Math.hypot(a.X-q.x,a.Y-q.y)-Math.hypot(b.X-q.x,b.Y-q.y));
  for(const p of near.slice(0,2)){g.moveTo(q.x,q.y);g.lineTo(p.X,p.Y)}
 }
 g.globalAlpha=.27*(1-.83*side)*(1-(fold?.power||0))*(fold?.release&&fold.full?ease((fold.age-440)/625):1);g.stroke();
 for(const p of stars){
  if(!p.f)continue;
  const x=p.X,y=p.Y,r=p.r*(mobile?.76:1);
  g.globalAlpha=p.f*(.73+.25*Math.sin(t*1.16+p.phase));g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  if(p.glint){
   const s=r*2.5+2;g.beginPath();g.moveTo(x-s,y);
   g.quadraticCurveTo(x,y,x,y-s*1.26);g.quadraticCurveTo(x,y,x+s,y);g.quadraticCurveTo(x,y,x,y+s*1.26);g.quadraticCurveTo(x,y,x-s,y);g.fill()
  }
 }
 // A translucent circular lens keeps the icon legible in the dense side view.
 g.globalAlpha=night?.46:.68;g.fillStyle='#ffcb30';
 g.beginPath();g.arc(cx,cy,coreRadius,0,Math.PI*2);g.fill();
 g.globalAlpha=1;effects()
}
const pointers=new Map();
function request(){if(!frame&&!document.hidden)frame=requestAnimationFrame(loop)}
function loop(now){
 frame=0;if(document.hidden)return;
 if(!paused||reset||fold)request();
 if(dialog.open||now-last<(!reset&&!fold?33:14))return;
 last=now;
 if(!paused&&!fold)t+=Math.min(.055,(now-then)*.001);then=now;
 updateFold(now);
 if(reset){
  const f=reduce.matches?1:Math.min(1,(now-reset.start)/650),s=1-(1-f)**3;
  yaw=reset.y*(1-s);pitch=reset.x*(1-s);
  view=new DOMMatrix().rotateSelf(0,yaw,0).rotateSelf(pitch,0,0);
  zoom=1+(reset.z-1)*(1-s);
  if(f===1){reset=null;pitch=yaw=0}
 }
 render()
}
let yaw=0,pitch=0;
function drag(dx,dy,factor=1){
 if(fold)return;
 reset=null;yaw+=dx*90/Math.min(360,width*.58);pitch-=dy*90/Math.min(360,height*.48);zoom=clamp(zoom*factor,.63,4);
 view=new DOMMatrix().rotateSelf(0,yaw,0).rotateSelf(pitch,0,0);render()
}
stagePointer();
function stagePointer(){
const field=$('main');
field.onpointerdown=e=>{
 if(e.button||pointers.size>=2)return;
 const host=e.target.closest('.planet,#star')||sky;
 if(e.target!==sky&&host===sky)return;
 host.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY])
};
field.onpointermove=e=>{
 const prev=pointers.get(e.pointerId);if(!prev)return;
 const x=e.clientX,y=e.clientY;
 if(!arm&&pointers.size)blockUntil=performance.now()+230;
 if(pointers.size===1)drag(x-prev[0],y-prev[1]);
 else{
  const [u,v]=Array.from(pointers.values()).find(p=>p!==prev);
  drag(0,0,Math.hypot(x-u,y-v)/Math.max(1,Math.hypot(prev[0]-u,prev[1]-v)))
 }
 pointers.set(e.pointerId,[x,y])
};
field.onlostpointercapture=field.onpointercancel=field.onpointerup=e=>pointers.delete(e.pointerId);
}
sky.onwheel=e=>{if(e.ctrlKey)return;e.preventDefault();drag(0,0,Math.exp(-e.deltaY*.0015))};
$('#home').onclick=()=>{
 const angle=a=>((a%360)+540)%360-180;
 reset={x:angle(pitch),y:angle(yaw),z:zoom,start:performance.now()};request()
};
// Hold outside a dialog to draw the entire page into the same spiral.
let arm=null,fold=null,blockUntil=0;
const flightMS=2240,turnEnd=2190;
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const sun=$('#star .sun'),mark=$('#star svg');
function beginFold(){
 const pieces=[...document.querySelectorAll('h1 img,h1 span,header button,.planet,footer>.platform,footer>.tip,footer button,#star .label')].map((el,i)=>{
  const b=el.getBoundingClientRect();
  return {el,x:b.left+b.width/2-cx,y:b.top+b.height/2-cy,wait:el.classList.contains('planet')?.09+i*.018:.28+(i%6)*.039}
 });
 root.classList.add('folding');reset=null;
 fold={start:performance.now(),release:0,pieces,elapsed:0,age:0,power:0,full:false,progress:0};
 request()
}
function finishFold(){
 if(!fold)return;
 for(const {el} of fold.pieces)for(const k of ['translate','rotate','scale','opacity'])el.style.removeProperty(k);
 for(const el of planets)el.pose=null;
 sun.style.removeProperty('scale');mark.style.removeProperty('opacity');root.classList.remove('folding');fold=null
}
function updateFold(now){
 const f=fold;if(!f)return;
 f.age=f.release?Math.max(0,now-f.release):0;
 if(f.age>=(f.full?turnEnd:940)){finishFold();return}
 if(!f.release)f.elapsed=Math.max(0,now-f.start);
 f.progress=Math.min(1,f.elapsed/flightMS);
 f.power=ease(f.progress/.83);
 if(f.release)f.power*=Math.exp(-f.age/212)*Math.cos(f.age/127);
 for(const {el,x,y,wait} of f.pieces){
  const collapse=ease((f.progress-wait)/(.97-wait));
  const release=f.release?clamp((f.age-wait*180)/790,0,1):0;
  const m=collapse*(1-release)**2*(1-1.74*release);
  const turn=reduce.matches?0:m*4.35;
  const s=Math.sin(turn),c=Math.cos(turn),k=(1-m)/(1+.4*Math.abs(s));
  const u=(x*c-y*s*width/height)*k,v=(x*s*height/width+y*c)*k;
  const flat=f.full&&f.release?1-ease(f.age/580):0;
  if(el.classList.contains('planet'))el.pose={x:cx+u*(1+flat*.45),y:cy+v*(1-flat*.83),angle:turn*.39,scale:1-m};
  el.style.translate=(u*(1+flat*.45)-x)+'px '+(v*(1-flat*.83)-y)+'px';
  el.style.rotate=turn*.39+'rad';el.style.scale=String(Math.max(.001,1-m));
  el.style.opacity=String(clamp(3*(1-m),0,1))
 }
 const focus=ease(f.progress*2)*(f.release?1-ease(f.age/680):1);
 f.sunSize=1-.58*focus+.05*focus*Math.sin(now/161);
 sun.style.scale=String(f.sunSize);
 mark.style.opacity=String(clamp(1-3*focus,0,1))
}
function releaseFold(){
 if(!fold||fold.release)return;
 const f=fold;f.release=performance.now();f.elapsed=f.release-f.start;f.full=f.elapsed>=flightMS;
 if(f.full){
  const sign=view.m32>0?1:-1;
  f.axis=[-sign*view.m33,0,sign*view.m31];
  f.angle=Math.acos(clamp(Math.abs(view.m32),0,1))*180/Math.PI
 }
 blockUntil=f.release+380;request()
}
function camera(){
 if(!fold?.release||!fold.full||fold.angle<.0001)return view;
 return new DOMMatrix().rotateAxisAngleSelf(...fold.axis,fold.angle*(1-ease((fold.age-340)/1850))).multiply(view)
}
function swirl(p,X,Y){
 const f=fold,x=X-cx,y=Y-cy;
 const d=Math.hypot(x/width,y/height),offset=p.phase*.026+Math.min(.2,d*.28);
 const m=ease((f.progress-offset)/(.82-offset));
 let mix=m,turn=m*(5.5+Math.max(0,.65-d)*4+p.phase*.16);
 if(f.release){
  mix*=Math.exp(-f.age/212)*Math.cos(f.age/127);
  turn=f.full?0:turn*(1-ease(f.age/710))
 }
 const flare=f.release&&f.full?Math.sin(Math.PI*clamp(f.age/795,0,1)):0;
 const c=Math.cos(turn),s=Math.sin(turn),radius=1-mix;
 p.X=cx+(x*c-y*s)*radius*(1+flare*.52);
 p.Y=cy+(x*s+y*c)*radius*(1-.79*flare)*(1-.47*Math.sin(mix*Math.PI));
 p.streak=f.release?0:4*mix*(1-mix);
 return radius<=.018?0:clamp(radius*4,0,1)
}
function effects(){
 const f=fold;if(!f)return;
 const size=Math.min(width*.47,height*.54);
 if(f.release){
  if(f.full)wave16(g,cx,cy,size,f.age,night);
  else if(f.age<500){
   g.strokeStyle='#ffbf00';g.lineWidth=1.6;g.globalAlpha=1-f.age/500;
   g.beginPath();g.arc(cx,cy,18+f.age*.52,0,Math.PI*2);g.stroke()
  }
 }else if(f.elapsed>=flightMS)radiate16(g,cx,cy,size,f.elapsed-flightMS,night);
 else{
  const strength=Math.sin(Math.PI*f.progress)**1.5;
  g.save();g.translate(cx,cy);g.rotate(f.progress*4.7);g.scale(1,.64);g.lineWidth=.9;
  g.strokeStyle=night?'#fff':'#131313';
  for(let i=0;i<26;i++){
   g.globalAlpha=strength*(.03+(i%6)*.021);g.beginPath();
   for(let j=0;j<72;j++){
    const q=j/72,r=(.025+.99*q*q)*size*(.6+.12*(i%5)),a=7.6-6.5*q+i*2.0944+.11*i;
    g.lineTo(Math.cos(a)*r,Math.sin(a)*r)
   }
   g.stroke()
  }
  g.restore()
 }
 g.globalAlpha=1
}
function disarm(){clearTimeout(arm?.timer);arm=null}
const stage=$('main');
stage.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary){disarm();releaseFold();return}
 if(fold?.release)finishFold();
 if(fold)return;
 disarm();arm={id:e.pointerId,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
  if(!arm)return;
  pointers.clear();beginFold()
 },320)}
},true);
window.addEventListener('pointermove',e=>{
 if(arm&&arm.id===e.pointerId&&!fold&&Math.hypot(e.clientX-arm.x,e.clientY-arm.y)>7)disarm()
},true);
function end(e){if(arm?.id===e.pointerId){disarm();releaseFold()}}
window.addEventListener('pointerup',end,true);window.addEventListener('pointercancel',end,true);
stage.addEventListener('click',e=>{
 if(e.detail>0&&(performance.now()<blockUntil||fold&&!fold.release)){e.preventDefault();e.stopPropagation()}
},true);
stage.addEventListener('contextmenu',e=>{if(arm||fold)e.preventDefault()});
window.addEventListener('blur',()=>{disarm();releaseFold();pointers.clear()});
stage.addEventListener('dragstart',e=>e.preventDefault());

document.addEventListener('visibilitychange',request);
window.addEventListener('resize',resize);resize();request();
