'use strict'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const root=document.documentElement,sections=all('main section'),cards=all('.copy'),topLinks=all('#chapters a')
const star=$('#stars'),dust=$('#dust'),scene=$('.universe'),earth=$('#earth'),sun=$('#sunrise')
const track=$('.track'),counter=$('.counter'),index=counter.querySelector('b'),jump=$('#explore'),browse=$('#browse'),bar=$('header')
const plane=$('#plane'),streaks=$('#streaks')
const scraps=['#ff5648','#ffb51c','#17b999','#6c70ff','#fc579f','#299eea','#ad65ed']
// Only the small strips animate at rest. The camera updates on scroll and resize.
for(let i=0;i<29;i++){
 const bit=document.createElement('i')
 const x=(i*37.27)%96
 let y=12+(i*11.61)%71
 if(x>11&&x<84&&y<56)y=53+(i*9.2)%32
 bit.style.cssText='left:'+x+'%;top:'+y+'%;--color:'+scraps[i%7]+';--time:'+(5+(i*3)%5)+'s;--delay:-'+(i*1.73)+'s;--size:clamp(5px,'+(.56+.19*(i%3))+'vmin,10px)'
 streaks.append(bit)
}
for(const [n,color] of scraps.entries()){
 const tail=document.createElement('i')
 tail.style.cssText='--piece:'+color+';--phase:'+(-.35*n)+'s'
 plane.append(tail)
}
const dialog=$('dialog'),motion=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=t=>Math.min(1,Math.max(0,t)),ease=t=>(t=clamp(t),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t
let stops=[],unit,W,H,step,mobile,current=-1,ticket=0,still=motion.matches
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
 $('meta[name=theme-color]').content=dawn?'#e3ebf5':'#040810'
}
themes()
$('#theme').onclick=()=>{
 const on=root.classList.toggle('dawn');themes()
 try{localStorage.hpDawn=on?'1':'0'}catch{}
}
function preference(value){
 still=value
 icon($('#motion'),value?'play':'pause')
 $('#motion').setAttribute('aria-label',value?'开启动画':'暂停动画')
 root.classList.toggle('still',value);cancelPress();update()
}
function navigate(i){
 if(i<0||i>5)return
 scrollTo({top:stops[i],behavior:still?'instant':'smooth'})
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
})
for(const button of all('.peek'))button.addEventListener('click',()=>{
 const chapter=button.closest('section')
 $('#title').textContent=chapter.querySelector('h2').textContent
 $('.example .overline').textContent=chapter.querySelector('.overline').textContent
 $('.example .desc').innerHTML=chapter.querySelector('.desc').innerHTML
 const img=$('.example img');img.alt=$('#title').textContent+' · Android 版画面';img.src='assets/'+chapter.id+'.webp'
 dialog.showModal()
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
function box(el,opacity){
 if(opacity<.003){if(el.style.visibility!=='hidden')el.style.visibility='hidden';return false}
 if(el.style.visibility!=='visible')el.style.visibility='visible'
 el.style.opacity=clamp(opacity).toFixed(3)
 return true
}
function space(el,x,y,w,rot,alpha){
 if(!box(el,alpha))return
 el.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) translate(-50%,-50%) rotate('+rot.toFixed(2)+'deg) scale('+(w/(el===earth?W*1.34:unit)).toFixed(5)+')'
}
// The captions live in a separate, fixed viewport. Only this small pixel canvas moves.
const path=$('#voyage'),sky=path.getContext('2d'),images={}
for(const name of ['coral','tidal','orchid','milky']){
 const texture=images[name]=new Image()
 texture.onload=update
 texture.src='assets/'+name+'.webp'
}
let seed=333
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const places=[[.5,.57],[.74,.48],[.29,.47],[.695,.5],[.31,.46],[.692,.5]]
const sprinkles=Array.from({length:643},(_,i)=>({
 u:random()*6.283,v:.14+random()*.94,z:random()*2.1,k:i%41===0?2:i%11===0?1:0,
 hue:i%7===0?scraps[i%6]:['#b4b4f0','#fff2de','#ffc785','#9bdbfa'][i%4]
}))
// Cross the curtains of the nebula at successively greater depths.
const wisps=[
 ['orchid',1.13,-.77,.45,1.7,-.44],['tidal',1.38,.56,-.5,1.4,-.46],
 ['coral',1.91,-.08,.18,1.5,-.58],['orchid',2.23,-.29,-.18,1.69,-.83],
 ['coral',2.39,.31,.32,1.25,-.38],
 ['tidal',2.88,.17,-.13,1.58,.71],['orchid',3.03,-.29,.15,1.33,.46],
 ['tidal',3.21,-.05,.24,1.56,.14],
 ['orchid',3.77,-.15,-.21,1.68,-.47],['coral',4.02,.12,.12,1.36,-.74],
 ['tidal',4.12,-.3,.13,1.7,-.56],['orchid',4.24,.07,.25,1.62,-.71]
]
function fly(p){
 if(!sky)return
 const w=path.width,h=path.height,r=mobile?w:Math.min(w,h*1.63)
 const i=Math.min(4,Math.floor(p)),v=ease(p-i)
 const x=mobile?w*.5:w*mix(places[i][0],places[i+1][0],v)
 const y=mobile?h*mix(.59,.295,ease(p)):h*mix(places[i][1],places[i+1][1],v)
 const day=root.classList.contains('dawn')
 sky.clearRect(0,0,w,h);sky.imageSmoothingEnabled=false
 function place(id,cx,cy,size,tilt,alpha){
  const im=images[id]
  if(alpha<.004||!im.naturalWidth)return
  sky.save();sky.globalAlpha=clamp(alpha)*(day?.86:1)
  sky.translate(cx,cy);sky.rotate(tilt)
  let h=size*im.naturalHeight/im.naturalWidth
  sky.drawImage(im,-size/2,-h/2,size,h);sky.restore()
 }
 // Near the end, leave the luminous spiral arm and look back at the whole galaxy.
 const far=ease((p-3.84)/1.16)
 place('milky',x,y,r*mix(2.18,mobile?1.13:.75,far),mix(-1.2,-.39,far),ease((p-3.72)/1.15))
 for(let j=wisps.length-1;j>=0;j--){
  const [id,z,ox,oy,width,turn]=wisps[j],a=p-z
  if(a< -1.23||a>.95)continue
  const reach=Math.pow(2,1.68*a),alpha=ease((a+1.23)*1.09)*(1-ease((a-.16)/.79))*(1-far)
  const l=mobile?1.38:.84
  place(id,x+r*ox*reach*l,y+r*oy*reach*l,width*r*reach*(mobile?1.06:.68),turn+.15*a,alpha)
 }
 const amount=ease(p/.8)
 const warp=Math.sin(Math.PI*p)**4*amount
 for(const s of sprinkles){
  const depth=(s.z+p*.9)%2.1,q=depth/2.1
  const length=(.035+q*q*1.14)*s.v*r
  let dx=Math.cos(s.u)*length,dy=Math.sin(s.u)*length*(mobile?1.48:.81)
  let px=Math.floor(x+dx),py=Math.floor(y+dy)
  if(px<0||px>=w||py<0||py>=h)continue
  sky.fillStyle=day?'#322b72':s.hue
  sky.globalAlpha=(.06+.94*amount)*Math.sin(Math.PI*q)*(.46+.25*s.k)
  sky.fillRect(px,py,1,1)
  if(s.k===2&&q>.25){sky.fillRect(px-1,py,3,1);sky.fillRect(px,py-2,1,5)}
  if(warp>.12&&s.k!==2){
   const n=Math.min(8,Math.floor(warp*length*.069))
   for(let k=1;k<=n;k++){
    sky.globalAlpha*=.82
    sky.fillRect(Math.round(px-k*dx/length),Math.round(py-k*dy/length),1,1)
   }
  }
 }
 sky.globalAlpha=1
 const px=mix(W*(mobile?.195:.153),x/w*W+Math.sin(p*3.36)*unit*.17,ease(p*.76))
 const py=mix(H*(mobile?.266:.60),y/h*H+Math.cos(p*2.47)*unit*.14,ease(p*.95))
 plane.style.transform='translate3d('+Math.round(px)+'px,'+Math.round(py)+'px,0) rotate('+Math.round(22*Math.sin(p*3.05))+'deg) scale('+(1-.7*ease(p*.82)-.22*far)+')'
 plane.style.opacity=String(1-far)
}
let camera=null,lastFrame=0
function paint(time=performance.now()){
 ticket=0
 const actual=clamp(scrollY/(step*5))*5
 const target=still?Math.round(actual):actual
 const delta=Math.min(34,Math.max(1,time-lastFrame))
 lastFrame=time
 if(still||camera===null||Math.abs(target-camera)<.001)camera=target
 else{
  camera+=(target-camera)*(1-Math.exp(-delta/42))
  update()
 }
 const p=camera
 // A small dead zone avoids flickering when the wheel rests on a boundary.
 const n=current<0||Math.abs(current-p)>.53?Math.round(p):current
 if(current!==n){
  cards.forEach((card,i)=>{card.inert=i!==n})
  chapter(n)
 }
 counter.style.setProperty('--pos',((p+1)/6).toFixed(3))
 const center=mobile?.5:.725,ay=mobile?.304:.51,R=Math.min(W,H*1.42)
 const v=ease(p),leaving=ease(p-1),fade=1-ease((p-.02)/.57)
 const start=Math.max(1.49*W,1.54*H)
 const pull=mobile?ease((p-.315)*1.58):ease((p-.18)*1.22)
 const radius=mix(start,R*(mobile?.68:.41),pull)*mix(1,.05,leaving)
 const X=W*mix(.5,center,v)-W*.06*leaving
 const Y=mix(.813*H+radius/2.18,H*ay,pull)-H*.13*leaving
 space(earth,X,Y,radius,-18*v-16*leaving,1-ease((p-1.07)/.67))
 if(box(sun,fade)){sun.style.top=(Y-radius/2.18)+'px';sun.style.left=(X-W*.054*v)+'px'}
 $('#ambient').style.opacity=String(.93*(1-v))
 star.style.transform='scale('+(1.14+p*.032)+') translate3d('+(-p*.24)+'%,'+(p*.11)+'%,0)'
 dust.style.transform='translate3d('+(Math.sin(p*2)*4)+'%,'+(3*Math.cos(p*3))+'%,0) scale('+(1.16+.43*Math.sin(p*Math.PI/2)**2)+')'
 fly(p)
}

function update(){if(!ticket)ticket=requestAnimationFrame(paint)}
function size(){
 W=innerWidth;step=sections[0].offsetHeight;H=step;unit=Math.min(innerWidth,innerHeight);mobile=matchMedia('(max-aspect-ratio:1/1)').matches
 stops=sections.map(el=>el.offsetTop)
 const scale=Math.min(.65,(mobile?526:760)/Math.max(W,H))
 const width=Math.round(W*scale),height=Math.round(H*scale)
 if(path.width!==width||path.height!==height){path.width=width;path.height=height}
 update()
}
window.addEventListener('scroll',update,{passive:true})
window.addEventListener('resize',size,{passive:true})
window.addEventListener('pageshow',size)
window.addEventListener('load',size)
const layer=$('#burst'),pen=layer.getContext('2d')
let press=null,animation=0,timer=0,ticks=0,points
function end(){
 cancelAnimationFrame(animation);animation=0;press=null;scene.style.opacity='';layer.hidden=true
 layer.width=layer.height=1
}
function cancelPress(){clearTimeout(timer);if(press)end()}
function draw(t){
 if(!press)return
 const age=press.fire?Math.max(0,t-press.fire):0,progress=press.fire?press.power:ease((t-press.start)/1150)
 if(age>1050){end();return}
 animation=requestAnimationFrame(draw)
 if(t-ticks<19)return
 ticks=t
 const endFade=1-ease(age/970),energy=progress*endFade
 const x=layer.width/2,y=layer.height/2
 scene.style.opacity=String(1-.91*energy)
 pen.clearRect(0,0,x*2,y*2)
 const swell=press.fire?Math.sin(clamp(age/960)*Math.PI):0
 const day=root.classList.contains('dawn')
 pen.fillStyle=day?'#17395e':'#e7f3ff';pen.globalAlpha=clamp(energy*4)
 for(let k=0;k<points.length;k+=4){
  const a=points[k],r=points[k+1],z=points[k+2]
  const dist=r*(1-progress)+swell*(.2+r)
  const theta=a+progress*(5.7-2*r)+age*.00065
  const dx=x+Math.cos(theta)*dist*y*1.22,dy=y+Math.sin(theta)*dist*y*(1-.79*swell)
  const id=k>>2,cc=id%7
  if(id%4===0){
   pen.fillStyle=scraps[cc]
   const side=Math.max(1,Math.round(z*(1+swell))),l=side*2
   const px=Math.floor(dx),py=Math.floor(dy+swell*age*.055)
   pen.fillRect(px,py,l,side);pen.fillRect(px-1,py+side,l,side)
   pen.fillStyle=day?'#17395e':'#e7f3ff'
  }else pen.fillRect(Math.floor(dx),Math.floor(dy),Math.ceil(z),Math.ceil(z))
 }
 const sunSize=(4+12*progress+28*swell)*endFade
 pen.globalAlpha=clamp(energy*5)
 for(let row=-6;row<=6;row++){
  const block=Math.max(1,Math.round(sunSize/6)),width=Math.round(Math.sqrt(39-row*row))
  pen.fillStyle='#ffb51c';pen.fillRect(x-width*block,y+row*block,2*width*block,block)
  pen.fillStyle='#fff6ac';pen.fillRect(x-(width-2)*block,y+row*block,2*(width-2)*block,block)
 }
}
window.addEventListener('pointerdown',e=>{
 if(still||dialog.open||!pen||e.button||!e.isPrimary||e.target.closest('a,button,nav,header,footer,dialog')){cancelPress();return}
 cancelPress()
 press={x:e.clientX,y:e.clientY,id:e.pointerId,start:0,fire:0}
 timer=setTimeout(()=>{
  if(!press)return
  const ratio=Math.min(1,1150/Math.max(W,H));layer.width=W*ratio;layer.height=H*ratio;layer.hidden=false
  if(!points)points=Float32Array.from({length:480*4},(_,i)=>i%4===0?Math.random()*6.283:i%4===1?Math.sqrt(Math.random())*1.75:i%4===2?Math.random()*1.8+.55:0)
  press.start=performance.now();animation=requestAnimationFrame(draw)
 },420)
},{passive:true})
window.addEventListener('pointermove',e=>{if(press&&!press.fire&&Math.hypot(press.x-e.clientX,press.y-e.clientY)>11)cancelPress()},{passive:true})
window.addEventListener('pointerup',e=>{
 if(!press||press.fire||e.pointerId!==press.id)return
 if(!press.start){cancelPress();return}
 press.fire=performance.now();press.power=ease((press.fire-press.start)/1150)
 if(press.power<.012)end()
},{passive:true})
for(const name of ['pointercancel','blur','pagehide','scroll'])window.addEventListener(name,cancelPress,{passive:true})
document.addEventListener('visibilitychange',cancelPress)
$('#motion').onclick=()=>preference(!still)
motion.addEventListener?.('change',()=>preference(motion.matches))
size();preference(still)
