'use strict'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const root=document.documentElement,sections=all('main section'),cards=all('.copy'),topLinks=all('#chapters a')
const scene=$('.universe')
const track=$('.track'),counter=$('.counter'),index=counter.querySelector('b'),jump=$('#explore'),browse=$('#browse'),bar=$('header')
const dialog=$('dialog'),motion=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=t=>Math.min(1,Math.max(0,t)),ease=t=>(t=clamp(t),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t
let stops=[],W,H,step,mobile,current=-1,ticket=0,still=motion.matches
function icon(el,id){el.querySelector('use').setAttribute('href','#'+id)}
sections.forEach((s,i)=>{
 const node=document.createElement('a')
 node.href='#'+s.id;node.setAttribute('aria-label',i?s.querySelector('h2').textContent:'首页');track.append(node)
})
const dots=all('.track a')
function menu(on){bar.classList.toggle('open',on);browse.setAttribute('aria-expanded',String(on));icon(browse,on?'close':'menu')}
browse.onclick=()=>menu(!bar.classList.contains('open'))
document.addEventListener('click',e=>{if(!browse.contains(e.target)&&bar.classList.contains('open'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
function themes(){
 const dawn=root.classList.contains('dawn')
 icon($('#theme'),dawn?'moon':'day');$('#theme').setAttribute('aria-label',dawn?'切换到深色模式':'切换到浅色模式')
 $('meta[name=theme-color]').content=dawn?'#ffffff':'#09090a'
}
themes()
// A non-interactive copy of the previous sky fades away. Input stays live.
let previousSky
$('#theme').onclick=()=>{
 previousSky?.remove()
 if(!still&&sky&&path.width){
  const snapshot=document.createElement('canvas')
  snapshot.width=path.width;snapshot.height=path.height
  snapshot.className='previousSky'
  snapshot.getContext('2d').drawImage(path,0,0)
  scene.append(snapshot)
  previousSky=snapshot
  snapshot.animate([{opacity:1},{opacity:0}],{duration:340,easing:'ease-in-out'}).onfinish=()=>snapshot.remove()
 }
 const on=root.classList.toggle('dawn');themes()
 if(camera!==null)fly(camera,current,shown)
 update()
 try{localStorage.hpSkyNight=on?'0':'1'}catch{}
}
function preference(value){
 still=value
 if(still)takeover()
 icon($('#motion'),value?'playSymbol':'pause')
 $('#motion').setAttribute('aria-label',value?'开启动画':'暂停动画')
 root.classList.toggle('still',value);cancelPress();update()
}
// Only links and keyboard navigation take a timed flight. Touch and wheel
// keep native scrolling and can interrupt it immediately at any position.
let flight=null
function takeover(){flight=null}
for(const type of ['wheel','touchstart','pointerdown'])
 window.addEventListener(type,takeover,{passive:true,capture:true})
function navigate(i){
 if(!sections[i])return
 cancelPress()
 const distance=Math.abs(i-camera)
 if(still||camera===null||distance<.04){
  flight=null;scrollTo(0,stops[i]);update();return
 }
 flight={from:camera,to:i,start:performance.now(),duration:Math.min(2800,1400*Math.sqrt(distance))}
 update()
}
all('a[href^="#"]').forEach(el=>el.addEventListener('click',e=>{
 const i=sections.findIndex(s=>'#'+s.id===el.hash)
 if(i<0||e.ctrlKey||e.metaKey||e.shiftKey)return
 e.preventDefault();if(dialog.open)dialog.close();menu(false);navigate(i)
}))
document.addEventListener('keydown',e=>{
 if(dialog.open||e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return
 const direction={ArrowDown:1,ArrowUp:-1,PageDown:1,PageUp:-1}[e.key]
 if(direction){e.preventDefault();if(!e.repeat)navigate(current+direction)}
 else if(['Home','End',' '].includes(e.key))takeover()
})
// Keep the lessons off the critical path of the sky.
let tutor
async function tryLesson(chapter){
 if(dialog.open)return
 takeover()
 $('#title').textContent=chapter.querySelector('h2').textContent
 const panel=$('#panel')
 panel.textContent='…'
 dialog.showModal()
 try{
  tutor??=await import('./trial.js?v=sky6')
  if(dialog.open)tutor.start(chapter.id)
 }catch(err){
  panel.textContent='暂时无法加载，请稍后重试。'
  console.error(err)
 }
}
for(const button of all('.peek')){
 const chapter=button.closest('section')
 button.setAttribute('aria-label','体验'+chapter.querySelector('h2').textContent)
 button.onclick=()=>tryLesson(chapter)
}
dialog.addEventListener('close',()=>{
 tutor?.stop()
 $('#source').open=false
})
$('#cross').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
function chapter(i){
 if(current===i)return
 current=i;root.classList.toggle('home',i===0)
 index.textContent='0'+i
 for(const [j,el] of [...dots,...topLinks].entries()){
  if((j<6?j:j-5)===i)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')
 }
 jump.classList.toggle('last',i===5)
 jump.querySelector('span').textContent=i===5?'返回下载':i?'继续探索':'向下探索'
 jump.href='#'+sections[(i+1)%6].id
}

// One camera, in units of a chapter. Stars and asteroid positions are seeded
// once. Moving backwards retraces the same field, even midway through a pass.
const path=$('#voyage'),sky=path.getContext('2d',{alpha:false})
const TAU=Math.PI*2
let seed=5731
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const between=(a,b)=>mix(a,b,random())
const gaussian=()=>random()+random()+random()-1.5

// Small hand-plotted asterisms. Edges are explicit so two unrelated stars
// can pass in the foreground without a new line blinking into existence.
const maps=[
 [[-68,-21,-44,-9,-21,13,7,18,37,26,58,0,26,-7,7,18],2],
 [[-62,-24,-30,15,-2,-15,24,18,60,-8],3],
 [[-48,-44,0,-12,10,-5,19,2,51,46,-27,29,0,-12,43,-39,-48,-44],4],
 [[-62,18,-25,3,8,3,36,-18,69,-21,55,8,36,-18],1],
 [[-40,45,-24,12,-26,-8,5,-40,35,-31,21,1,-24,12],3],
 [[-63,18,-34,28,-6,9,20,10,39,-22,58,-32],2],
 [[-55,-8,-21,-23,-12,5,22,28,54,0,22,-12,-12,5],4],
 [[-44,22,-9,12,8,-6,48,-24,8,-6,-7,-29,8,-6,23,32],1],
 [[-45,0,-18,30,-4,19,7,21,37,-20,56,-25],4],
 [[-65,2,-23,6,8,30,14,0,-23,6,0,-24,14,0,61,-6],3],
 [[-49,-24,-15,-14,-3,13,16,18,41,2],1],
 [[-30,-40,-32,-3,-9,17,40,27,33,-14,-32,-3],4]
]
// Fractions of the local field, then scale and tilt in radians.
const rim=[
 [-.328,-.215,1.06,-.59],[-.41,.018,.84,.37],[-.256,.231,.86,-.65],
 [.321,-.201,1.02,.51],[.378,.07,.92,-.75],[.23,.251,.95,.13],
 [-.112,-.284,.71,.48],[.105,-.31,.72,-.31],[-.123,.342,.77,.13],
 [.072,.327,.73,-.4],[-.457,.315,.59,.02],[.442,-.343,.64,-.51],
 [-.195,-.064,.78,-.74],[.173,-.061,.80,1.12],[-.074,.134,.69,-.52],[.119,.081,.72,-.33]
]
const systems=sections.map((_,n)=>{
 const groups=rim.map(([x,y,s,angle],k)=>{
  const [coords,glint]=maps[(k+n*5)%maps.length]
  const nodes=[]
  const direction=angle+(n?between(-.74,.74):0)
  for(let j=0;j<coords.length;j+=2){
   const a=coords[j]*s,b=coords[j+1]*s
   const seen=nodes.some(o=>o.a===a&&o.b===b)
   nodes.push({a,b,x:a*Math.cos(direction)-b*Math.sin(direction),y:b*Math.cos(direction)+a*Math.sin(direction),
    size:seen?0:between(.93,2.32),spark:j===2*glint&&(k+n)%3!==1,power:between(.59,.98)})
  }
  return {x:x+(n?between(-.038,.038):0),y:y+(n?between(-.038,.038):0),nodes,depth:between(.79,1.23)}
 })
 const dust=Array.from({length:760},()=>{
  const a=random()*TAU,r=.08+Math.sqrt(random())*.51
  return {x:r*Math.cos(a),y:r*Math.sin(a)*.838,s:between(.44,1.26),a:between(.13,.60)}
 })
 return {groups,dust}
})
const distanceStars=Array.from({length:370},()=>({
 x:between(-.15,1.15),y:between(-.1,1.1),z:between(.1,1),s:between(.55,1.55),a:between(.09,.42)
}))

// A depth-ordered dust corridor between each pair of suns. Debris has the
// same projection as the smaller points, with individual angular velocities.
function stone(){
 const vertices=[]
 for(let i=0;i<7;i++){
  const a=(i+random()*.36)*TAU/7,r=between(.67,1.1)
  vertices.push([Math.cos(a)*r,Math.sin(a)*r*.77])
 }
 return vertices
}
const corridors=sections.slice(1).map((_,n)=>{
 const grit=Array.from({length:530},(_,i)=>{
  const a=TAU*random(),r=between(.039,.54),rock=i%17===0
  return {x:r*Math.cos(a),y:r*Math.sin(a),z:between(.35,1.68),size:rock?between(2,9.6):between(.32,1.06),
   a:between(.38,.95),spin:between(-2.3,2.3),rock:rock?stone():null}
 })
 // One near miss at the edge of the sightline. The middle two flights
 // have more of the dust lane and less debris.
 if(n!==1&&n!==3){
  grit[0].x=n===2 ? .174:-.138;grit[0].y=n===2?-.06:.083
  grit[0].size=n===0?11:14;grit[0].a=.83;grit[0].z=.811
 }
 const mist=Array.from({length:760},()=>{
  const x=between(-.76,.76)
  return {x,y:gaussian()*.112+Math.sin(x*6+n)*.085,z:between(.86,1.86),size:between(.45,1.54),a:between(.1,.46)}
 })
 return {grit,mist}
})
let unit=1,tone='#17171b',air='#fff',light=true,now=0
function dot(x,y,r,a){
 if(a<.008||x< -6||x>W+6||y< -6||y>H+6)return
 if(collecting&&a>.07&&r<5&&points.length<7500){
  const dx=x-press.star.x,dy=y-press.star.y
  points.push(Math.atan2(dy,dx),Math.sqrt(dx*dx+dy*dy),r,a)
 }
 sky.globalAlpha=clamp(a)
 if(r<.95)sky.fillRect(x-r,y-r,2*r,2*r)
 else{sky.beginPath();sky.arc(x,y,r,0,TAU);sky.fill()}
}
function sparkle(x,y,r,a){
 sky.globalAlpha=clamp(a)
 sky.beginPath();sky.moveTo(x,y-r)
 sky.quadraticCurveTo(x+r*.073,y-r*.115,x+r*.88,y)
 sky.quadraticCurveTo(x+r*.073,y+r*.115,x,y+r)
 sky.quadraticCurveTo(x-r*.073,y+r*.115,x-r*.88,y)
 sky.quadraticCurveTo(x-r*.073,y-r*.115,x,y-r)
 sky.fill()
}
function sun(x,y,r){
 // Keep linework and the closest debris out of the sun's glow.
 const falloff=sky.createRadialGradient(x,y,r,x,y,r*3.86)
 falloff.addColorStop(0,air);falloff.addColorStop(.25,air)
 falloff.addColorStop(1,light?'#ffffff00':'#09090a00')
 sky.globalAlpha=1;sky.fillStyle=falloff
 sky.fillRect(x-r*4,y-r*4,r*8,r*8)
 const halo=sky.createRadialGradient(x,y,r*.36,x,y,r*4.25)
 halo.addColorStop(0,light?'#14141459':'#ffffffaa')
 halo.addColorStop(.28,light?'#1515152b':'#ffffff42')
 halo.addColorStop(.66,'#92929213');halo.addColorStop(1,'#92929200')
 sky.fillStyle=halo
 sky.fillRect(x-r*4.3,y-r*4.3,r*8.6,r*8.6)
 sky.fillStyle=light?'#161616':'#ffffff'
 sky.beginPath();sky.arc(x,y,r,0,TAU);sky.fill()
 sky.fillStyle=tone
}
function constellation(group,x,y,size,angle,alpha){
 const cos=Math.cos(angle)*size,sin=Math.sin(angle)*size
 sky.beginPath()
 for(const s of group.nodes){
  s.sx=x+s.x*cos-s.y*sin
  s.sy=y+s.y*cos+s.x*sin
  sky.lineTo(s.sx,s.sy)
 }
 sky.globalAlpha=.29*alpha
 sky.lineWidth=Math.max(.53,.89*Math.sqrt(size))
 sky.stroke()
 for(const s of group.nodes){
  if(!s.size)continue
  const r=s.size*Math.sqrt(size)
  if(s.spark){
   const twinkle=.91+Math.sin(now*1.8+s.a)*.11
   sparkle(s.sx,s.sy,7.8*size*twinkle,alpha*twinkle)
  }
  dot(s.sx,s.sy,r,alpha*s.power)
 }
}

// The origin follows one uninterrupted retreat, even when the nearest
// planet changes. Keep a visible angular diameter at the far end.
function solarOrigin(p){
 const radius=Math.min(mobile?W*.026:H*.0178,22)
 const distance=1+.51*p
 const floor=Math.min(radius*.49,mobile?3.3:4.35)
 const x=.5-.38*(1-Math.exp(-.81*p))
 const y=.306-(mobile ? .117:.104)*(1-Math.exp(-.91*p))
 return {x:W*x,y:H*y,r:floor+(radius-floor)/distance,s:.025+.975/(1+8*p*p),q:-p}
}
function project(i,p){
 const q=i-p,s=1/(1+11*q*q),shift=q/Math.sqrt(.245+q*q)
 const side=i%2?1:-1
 const fx=mobile ? .50 : .50+side*.217
 const fy=mobile ? .322 : .487
 const farY=mobile?(i%2 ? .36:.485):(i%2 ? .31:.727)
 const drift=.481*shift*(mobile?1:1-.68*s)
 return {x:W*(.5+(fx-.5)*Math.sqrt(s)+drift),y:H*mix(farY,fy,s),s,q}
}
// Small monochrome globes. Bake the surface and shadows once. The sun
// lights the left limb in the texture; the projection aims it back at home.
const worlds=[null,
 {scale:.89,phase:.43,relief:.86},
 {scale:1.06,phase:.25,relief:.94},
 {scale:.98,phase:-.65,relief:1},
 {scale:1.09,phase:.57,relief:.88},
 {scale:.97,phase:-.21,relief:.96}
]
function surface(i){
 const map=document.createElement('canvas'),size=384
 map.width=map.height=size
 const ctx=map.getContext('2d')
 const {phase,relief}=worlds[i],horizontal=Math.sqrt(1-phase*phase)
 const pixels=ctx.createImageData(size,size),bytes=pixels.data
 let state=i*2707
 for(let row=0;row<size;row++){
  const y=(row+.5)*2/size-1
  const cloud=i===2?Math.sin(y*13)+.42*Math.sin(y*29.8):0
  for(let col=0;col<size;col++){
   const x=(col+.5)*2/size-1,r2=x*x+y*y
   if(r2>=1)continue
   const z=Math.sqrt(1-r2),incidence=-x*horizontal+phase*z
   const day=clamp(incidence*1.32+.035)
   const edge=1-z,rim=edge*edge*edge
   let surfaceTone=relief
   if(i===2){
    const v=y+.17*x+.16*z
    surfaceTone-=.092*cloud+.15*Math.sin(v*14)+.045*Math.sin(v*48)
   }else if(i===4){
    const v=y-.34*x+.48*z
    surfaceTone-=.15*ease((v+.16)*14)*ease((.07-v)*19)+.12*ease((-v-.39)*19)
    surfaceTone+=.11*ease((v-.48)*4)
   }
   state=(Math.imul(state,1664525)+1013904223)>>>0
   const grain=(state/4294967296-.5)*(13+47*day*(1-day)*4)
   const shade=24+18*(1-z)+Math.min(196,Math.sqrt(day)*206*surfaceTone)+rim*33+grain
   const k=4*(row*size+col)
   bytes[k]=bytes[k+1]=shade;bytes[k+2]=shade+2
   bytes[k+3]=255*clamp((1-r2)*size*.25)
  }
 }
 ctx.putImageData(pixels,0,0)
 if(i===1){
  ctx.translate(size/2,size/2);ctx.scale(size/2,size/2)
  for(const [x,y,r] of [[-.51,-.38,.154],[-.22,-.61,.065],[-.34,.33,.19],[-.53,.56,.04],[-.75,.17,.077],[.09,-.18,.102],[.12,.59,.068],[-.08,.69,.026]]){
   const crater=ctx.createLinearGradient(x-r,y,x+r,y)
   crater.addColorStop(0,'#0000004a');crater.addColorStop(.78,'#10101014');crater.addColorStop(1,'#ffffff50')
   ctx.fillStyle=crater;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
  }
 }
 return map
}
// Prepare one globe per idle interval. A direct link can still render
// its destination immediately if the browser isn't idle yet.
function warmWorlds(){
 const i=worlds.findIndex(world=>world&&!world.map)
 if(i<0)return
 if(!flight&&Math.abs(wake)<.03)worlds[i].map=surface(i)
 else{setTimeout(warmWorlds,180);return}
 queueWorld()
}
function queueWorld(){
 if(window.requestIdleCallback)requestIdleCallback(warmWorlds)
 else setTimeout(warmWorlds,85)
}
queueWorld()
function planet(i,body,origin){
 const {x,y,q}=body,range=Math.abs(q)
 if(range>=1.4)return
 const world=worlds[i]
 const base=Math.min(mobile?W*.16:W*.108,mobile?H*.106:H*.148,170)
 const r=base*world.scale/(1+11*q*q)**1.25
 const alpha=1-ease((range-.8)/.6)
 if(r<1){dot(x,y,r,alpha*.79);return}
 const angle=Math.atan2(y-origin.y,x-origin.x)
 const map=world.map||(world.map=surface(i))
 sky.save();sky.translate(x,y);sky.rotate(angle)
 sky.globalAlpha=alpha
 if(r>8){
  const margin=Math.min(r*.22,19)
  const clearance=sky.createRadialGradient(0,0,r-.5,0,0,r+margin)
  clearance.addColorStop(0,air);clearance.addColorStop(1,light?'#ffffff00':'#09090a00')
  sky.fillStyle=clearance
  sky.fillRect(-r-margin,-r-margin,2*(r+margin),2*(r+margin))
 }
 sky.drawImage(map,-r,-r,r*2,r*2)
 sky.restore()
 if(i===3||i===5){
  const a=(i===3?-.45:2.7)+q*.86+.042*Math.sin(now*.27)
  const m=r*(i===3 ? .126:.076)
  const moon=worlds[1].map||(worlds[1].map=surface(1))
  sky.save();sky.translate(x+Math.cos(a)*r*1.41,y+Math.sin(a)*r*1.41)
  sky.rotate(angle);sky.globalAlpha=alpha*ease((r-5)/35)
  sky.drawImage(moon,-m,-m,m*2,m*2)
  sky.restore()
 }
}
function starField(i,star){
 const {x,y,s,q}=star,fade=i===0 ? .38+.62*s:1-ease((Math.abs(q)-.64)/.79)
 if(fade<=0)return
 const home=i===0,spread=Math.sqrt(s),strength=fade*(.20+.80*spread)
 const width=mobile?Math.min(W*.98,H*.646):home?Math.min(W*.963,H*1.79):Math.min(W*.599,H*1.025)
 const height=mobile?width*.99:home?H*.901:width*.854
 const cy=home?y+(mobile?0:H*.184)*s:y
 const size=Math.min(width/(mobile?491:home?890:642),height/543,1.8)
 const angle=(home?q*.68/(1-q*.56):q*(i%2?-.78:.68))+.036*Math.sin(now*.18+i*5)+(home?0:[0,-.178,.141,-.051,.246,-.112][i])
 const cos=Math.cos(angle),sin=Math.sin(angle)
 const {groups,dust}=systems[i]
 for(let k=0;k<(mobile?370:home?dust.length:554);k++){
  const d=dust[k],dx=d.x*width*spread,dy=d.y*height*spread
  const px=x+cos*dx-sin*dy,py=cy+cos*dy+sin*dx
  dot(px,py,d.s*(mobile ? .77:1)*unit*(.63+.37*spread),strength*d.a)
 }
 for(let j=0;j<(home&&!mobile?12:groups.length);j++){
  const g=groups[j]
  const dx=g.x*width*spread,dy=g.y*height*spread
  const theta=angle*g.depth+.036*Math.sin(now*.21+g.x*20)
  const px=x+Math.cos(theta)*dx-Math.sin(theta)*dy
  const py=cy+Math.cos(theta)*dy+Math.sin(theta)*dx
  constellation(g,px,py,size*spread*g.depth,theta,strength)
 }
}
function rock(d,x,y,r,angle,a){
 const cos=Math.cos(angle)*r,sin=Math.sin(angle)*r
 sky.save()
 sky.transform(cos,sin,-sin,cos,x,y)
 sky.globalAlpha=clamp(a)
 sky.beginPath()
 for(const [x,y] of d.rock)sky.lineTo(x,y)
 sky.closePath();sky.fill()
 sky.fillStyle=air;sky.globalAlpha=.29*a
 sky.beginPath();sky.moveTo(.14,-.21)
 for(let j=1;j<=4;j++)sky.lineTo(...d.rock[j])
 sky.fill()
 sky.globalAlpha=.13*a
 sky.beginPath();sky.moveTo(.14,-.21)
 for(let j=4;j<=6;j++)sky.lineTo(...d.rock[j])
 sky.fill()
 sky.restore()
}
function transit(p){
 const i=Math.min(4,Math.floor(p)),t=p-i
 const travel=Math.sin(t*Math.PI)**2
 if(travel<.003)return
 const {mist,grit}=corridors[i]
 const slope=i%2?-1:1
 const cx=(.50+.165*slope*Math.sin((t-.51)*5.2))*W
 const cy=(.45+.148*Math.sin(t*Math.PI*1.66+i*1.4))*H
 const radius=mobile?Math.min(H*.79,W*1.59):Math.min(W*.83,H*1.5)
 const roll=slope*(t-.5)*1.18
 const cos=Math.cos(roll),sin=Math.sin(roll)
 const zoom=.35*t+.65*ease(t)
 const streak=travel*travel*wake
 const cloudy=i===1||i===3
 // A stream of powder seen nearly edge-on, banking as the camera passes.
 const tilt=slope*(mobile?-.93:-.39)+roll*.68
 const c=Math.cos(tilt),s=Math.sin(tilt)
 for(let k=0;k<(mobile?405:mist.length);k++){
  const d=mist[k],z=d.z-zoom*.74,m=radius/z
  const x=cx+(d.x*c-d.y*s)*m,y=cy+(d.y*c+d.x*s)*m
  dot(x,y,Math.min(2,d.size*.72/z)*unit,(cloudy?1.64:.89)*travel*d.a*ease((z-.12)/.42))
 }
 // An intervening constellation comes close enough to see the whole
 // asterism slide past, then recedes towards the departing planet.
 const groups=systems[i+1].groups
 const span=Math.min(W*(mobile ? .00265:.00168),H*.0031)
 const tiltNear=slope*(t-.5)*1.23
 const weight=travel
 const crossing=mobile ? .35:.46
 constellation(groups[(i*3)%10],W*(.5+(.5-t)*.93),H*(crossing+.106*slope),
  span*(.55+.7*t),tiltNear,.96*weight)
 constellation(groups[11-i],W*(.44+(.5-t)*.49),H*(crossing-.139*slope),
  span*(.49+.36*t),-.34+roll*.5,.7*weight)
 for(let k=0;k<(mobile?332:grit.length);k++){
  const d=grit[k],z=d.z-zoom
  if(z<=.065)continue
  const m=radius/z,dx=(d.x*cos-d.y*sin)*m,dy=(d.y*cos+d.x*sin)*m
  const x=cx+dx,y=cy+dy
  if(x< -105||x>W+105||y< -105||y>H+105)continue
  const a=travel*d.a*ease((z-.065)/.235)
  const r=d.size*unit/z
  if(d.rock){
   if(cloudy&&k%4!==0)continue
   rock(d,x,y,r*(mobile ? .58:1),i+d.spin*t+roll,a)
  }else{
   const trail=Math.min(.193,.042/z)*streak
   if(Math.abs(trail)>.004){
    sky.globalAlpha=.48*a*Math.min(1,Math.abs(wake)*3);sky.lineWidth=Math.min(1.6,r)*.94
    sky.beginPath();sky.moveTo(x,y)
    sky.lineTo(x-(dx-dy*z*.46*slope)*trail,y-(dy+dx*z*.46*slope)*trail);sky.stroke()
   }
   dot(x,y,Math.min(2.35,r),a)
  }
 }
}
// Soft, text-sized clearings preserve space between letters. They travel
// with the caption opacity, never as rectangular backplates.
let clearings=[]
function clearType(i,alpha){
 if(alpha===0)return
 const {cx,cy,rx,ry}=clearings[i]
 sky.save()
 sky.translate(cx,cy);sky.scale(rx,ry)
 const g=sky.createRadialGradient(0,0,.16,0,0,1)
 const color=light?'255,255,255':'9,9,10'
 g.addColorStop(0,air);g.addColorStop(.48,'rgba('+color+',.96)')
 g.addColorStop(.72,'rgba('+color+',.69)');g.addColorStop(1,'rgba('+color+',0)')
 sky.fillStyle=g
 sky.globalAlpha=alpha
 sky.fillRect(-1,-1,2,2)
 sky.restore()
}
function fly(p,i,opacity){
 if(!sky)return
 light=root.classList.contains('dawn')
 air=light?'#fff':'#09090a';tone=light?'#111115':'#fafafa'
 sky.setTransform(path.width/W,0,0,path.height/H,0,0)
 sky.globalAlpha=1;sky.fillStyle=air;sky.fillRect(0,0,W,H)
 sky.fillStyle=sky.strokeStyle=tone
 for(let j=0;j<(mobile?155:distanceStars.length);j++){
  const d=distanceStars[j]
  const x=W*((d.x-.096*p*d.z+1.45)%1.3-.15)
  const y=H*(d.y+.061*Math.sin(d.z*6+p*2))
  dot(x,y,d.s*unit*.67,d.a)
 }
 if(mobile&&p<.85){
  const fade=1-ease(p/.85)
  for(let j=0;j<88;j++){
   const d=distanceStars[j]
   dot(W*d.x,H*(.70+.25*d.y)+Math.sin(now*.25+j)*2,d.s*.62,fade*d.a*.82)
  }
 }
 const origin=solarOrigin(p)
 const first=Math.max(1,Math.floor(p)-1),last=Math.min(5,Math.ceil(p)+1)
 starField(0,origin)
 for(let j=first;j<=last;j++)starField(j,project(j,p))
 for(let j=first;j<=last;j++)planet(j,project(j,p),origin)
 transit(p)
 clearType(i,opacity)
 sun(origin.x,origin.y,origin.r)
 sky.globalAlpha=1
}

let camera=null,lastFrame=0,idle=0,shown=-1,wake=0
function paint(time=performance.now()){
 ticket=0
 if(document.hidden||dialog.open||press?.start)return
 const actual=clamp(scrollY/(step*5))*5
 const target=still?Math.round(actual):actual
 const delta=Math.min(40,Math.max(1,time-lastFrame))
 lastFrame=time
 const before=camera
 if(flight){
  const {from,to,start,duration}=flight,t=clamp((time-start)/duration)
  camera=mix(from,to,ease(t))
  scrollTo(0,Math.round(camera*step))
  if(t===1)flight=null
  update()
 }else if(still||camera===null||Math.abs(target-camera)<.00015)camera=target
 else{
  // Integrate using elapsed time, including on high-refresh displays. Stay close
  // to native scroll even across large flings.
  const stepSize=(target-camera)*(1-Math.exp(-delta/74))
  camera+=Math.sign(stepSize)*Math.min(Math.abs(stepSize),delta*.018)
  update()
 }
 if(!still)now+=delta*.001
 const velocity=before===null?0:(camera-before)*1000/delta
 wake=still?0:mix(wake,Math.max(-1,Math.min(1,velocity*.9)),1-Math.exp(-delta/52))
 if(Math.abs(wake)>.01)update()
 const p=camera
 const n=Math.round(p),alpha=still?1:1-ease((Math.abs(n-p)-.216)/.279)
 if(current!==n){
  if(current>=0)cards[current].style.opacity=''
  cards.forEach((card,i)=>{card.inert=i!==n})
  chapter(n)
 }
 if(before!==camera||shown!==alpha||!cards[n].style.opacity){
  shown=alpha
  cards[n].style.opacity=alpha.toFixed(4)
  cards[n].style.pointerEvents=alpha<.12?'none':''
  counter.style.setProperty('--pos',((p+1)/6).toFixed(3))
 }
 fly(p,n,alpha)
 if(!ticket&&!still&&!document.hidden&&!dialog.open&&!press?.start)idle=setTimeout(update,39)
}
function update(){
 clearTimeout(idle)
 if(!ticket)ticket=requestAnimationFrame(paint)
}
function size(){
 if(innerWidth!==W)takeover()
 W=innerWidth;step=sections[0].offsetHeight;H=innerHeight;mobile=matchMedia('(max-aspect-ratio:1/1)').matches
 stops=sections.map(el=>el.offsetTop)
 unit=Math.min(1.28,Math.max(.76,Math.min(W/860,H/770)))
 const scale=Math.min(devicePixelRatio||1,2,1872/Math.max(W,H))
 const width=Math.round(W*scale),height=Math.round(H*scale)
 if(path.width!==width||path.height!==height){path.width=width;path.height=height}
 clearings=cards.map((el,i)=>{
  const title=el.querySelector(i?'h2':'h1').getBoundingClientRect()
  const b=el.getBoundingClientRect(),w=i?Math.min(title.width,mobile?340:W*.315):title.width
  return {cx:i&&!mobile?title.left+w*.426:W/2,cy:(title.top+b.bottom)*.5,
   rx:i?w*.97:Math.max(w*.887,230),ry:Math.max((b.bottom-title.top)*.983,118)}
 })
 update()
}
window.addEventListener('scroll',update,{passive:true})
window.addEventListener('resize',size,{passive:true})
window.addEventListener('pageshow',size)
window.addEventListener('load',size)
document.addEventListener('visibilitychange',update)
dialog.addEventListener('close',update)

const layer=$('#burst'),pen=layer.getContext('2d')
const points=[]
let press=null,animation=0,timer=0,collecting=false
function end(){
 cancelAnimationFrame(animation);animation=0;press=null;scene.style.opacity='';layer.hidden=true
 layer.width=layer.height=1
 update()
}
function cancelPress(){clearTimeout(timer);if(press)end()}
// The long-press effect samples this frame's stars and uses the very same
// sun, so a press never spawns a second sky or a sun over the wordmark.
function draw(t){
 if(!press)return
 const age=press.fire?Math.max(0,t-press.fire):0
 const progress=press.fire?press.power:ease((t-press.start)/1150)
 if(age>1050){end();return}
 animation=requestAnimationFrame(draw)
 const energy=progress*(1-ease(age/980))
 const {x,y}=press.star
 const blend=ease(energy*4)
 scene.style.opacity=String(1-blend)
 pen.clearRect(0,0,W,H)
 const swell=press.fire?Math.sin(clamp(age/960)*Math.PI)*progress:0
 const disk=1-.86*swell
 pen.fillStyle=tone
 for(let k=0;k<points.length;k+=4){
  const a=points[k],r=points[k+1],z=points[k+2]
  const dist=r*(1-progress)+swell*(.19*H+r)
  const theta=a+progress*(5.7-2.1*r/H)+age*.00065
  const dx=x+Math.cos(theta)*dist,dy=y+Math.sin(theta)*dist*disk
  pen.globalAlpha=blend*clamp(points[k+3]+.15*swell)
  pen.fillRect(dx-z,dy-z,z*2,z*2)
 }
 const sunSize=press.radius*(1+progress*.59+swell*.6)
 const halo=pen.createRadialGradient(x,y,0,x,y,sunSize*(4+3*swell))
 halo.addColorStop(0,'#aaaaaab0');halo.addColorStop(1,'#aaaaaa00')
 pen.fillStyle=halo;pen.globalAlpha=blend;pen.fillRect(0,0,W,H)
 pen.fillStyle=light?'#161616':'#ffffff'
 pen.beginPath();pen.arc(x,y,sunSize,0,TAU);pen.fill()
 if(progress===1&&!press.fire)cancelAnimationFrame(animation)
}
window.addEventListener('pointerdown',e=>{
 if(dialog.open||!sky||!pen||e.button||!e.isPrimary||e.target.closest('a,button,nav,header,footer,dialog')){cancelPress();return}
 cancelPress()
 press={x:e.clientX,y:e.clientY,id:e.pointerId,start:0,fire:0}
 if(still)return
 timer=setTimeout(()=>{
  if(!press||current<0)return
  const ratio=Math.min(devicePixelRatio||1,1.6,1490/Math.max(W,H))
  layer.width=W*ratio;layer.height=H*ratio;layer.hidden=false
  pen.setTransform(layer.width/W,0,0,layer.height/H,0,0)
  press.star=solarOrigin(camera)
  press.radius=press.star.r
  points.length=0
  collecting=true
  fly(camera,current,shown)
  collecting=false
  press.start=performance.now();animation=requestAnimationFrame(draw)
 },420)
},{passive:true})
window.addEventListener('pointermove',e=>{if(press&&!press.fire&&Math.hypot(press.x-e.clientX,press.y-e.clientY)>11)cancelPress()},{passive:true})
window.addEventListener('pointerup',e=>{
 if(!press||press.fire||e.pointerId!==press.id)return
 if(!press.start){
  const tap=Math.hypot(e.clientX-press.x,e.clientY-press.y)<9
  cancelPress()
  if(tap&&current>0&&Math.abs(camera-current)<.21){
   const body=project(current,camera)
   const hit=Math.min(mobile?W*.16:W*.108,mobile?H*.106:H*.148,170)*worlds[current].scale
   if(Math.hypot(e.clientX-body.x,e.clientY-body.y)<hit+12)tryLesson(sections[current])
  }
  return
 }
 press.fire=performance.now();press.power=ease((press.fire-press.start)/1150)
 cancelAnimationFrame(animation)
 if(press.power<.012)end()
 else animation=requestAnimationFrame(draw)
},{passive:true})
for(const name of ['pointercancel','blur','pagehide','scroll','resize'])window.addEventListener(name,cancelPress,{passive:true})
document.addEventListener('visibilitychange',cancelPress)
$('#motion').onclick=()=>preference(!still)
motion.addEventListener?.('change',()=>preference(motion.matches))
size();preference(still)
