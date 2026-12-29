'use strict'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const root=document.documentElement,sections=all('main section'),cards=all('.copy'),topLinks=all('#chapters a')
const star=$('#stars'),dust=$('#dust'),scene=$('.universe'),earth=$('#earth'),sat=$('#saturn'),ice=$('#ice'),cloud=$('#cloud'),galaxy=$('#galaxy'),satellite=$('#satellite'),sun=$('#sunrise')
const track=$('.track'),counter=$('.counter'),index=counter.querySelector('b'),jump=$('#explore'),browse=$('#browse'),bar=$('header')
const scrim=$('.shade'),plane=$('#plane'),streaks=$('#streaks')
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
 node.href='#'+s.id;node.setAttribute('aria-label',i?s.querySelector('h2').textContent:'首頁');track.append(node)
})
const dots=all('.track a')
function menu(on){bar.classList.toggle('open',on);browse.setAttribute('aria-expanded',String(on));icon(browse,on?'close':'menu')}
browse.onclick=()=>menu(!bar.classList.contains('open'))
document.addEventListener('click',e=>{if(!browse.contains(e.target)&&bar.classList.contains('open'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
function themes(){
 const dawn=root.classList.contains('dawn')
 icon($('#theme'),dawn?'moon':'day');$('#theme').setAttribute('aria-label',dawn?'切換至夜間模式':'切換至明亮模式')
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
 $('#motion').setAttribute('aria-label',value?'開啟動態效果':'暫停動態效果')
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
 const img=$('.example img');img.alt=$('#title').textContent+' · Android 版畫面';img.src='assets/'+chapter.id+'.webp'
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
 jump.querySelector('span').textContent=i===5?'回到下載頁':i?'繼續探索':'向下探索'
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
function paint(){
 ticket=0
 const actual=clamp(scrollY/(step*5))*5
 const p=still?Math.round(actual):actual
 const n=Math.round(actual)
 chapter(n);counter.style.setProperty('--pos',((actual+1)/6).toFixed(3))
 for(let i=0;i<6;i++){
  const diff=actual-i,el=cards[i]
  const active=i===n
  if(el.inert===active)el.inert=!active
  if(!active&&Math.abs(diff)>1.08)continue
  const offset=diff*(step-(still?0:Math.min(56,step*.065)))
  const anchor=!i||mobile?'-50%':'0px'
  el.style.transform='translate3d(0,calc('+anchor+' + '+offset.toFixed(2)+'px),0) scale('+(still?1:1-diff*.055).toFixed(4)+')'
 }
 const center=mobile?.5:.725,ay=mobile?.304:.51,R=Math.min(W,H*1.42)
 const v=ease(p),leaving=ease(p-1),fade=1-ease((p-.02)/.64)
 // One continuous camera move from the planetary limb to the whole globe.
 const start=Math.max(1.49*W,1.54*H)
 const cut=1-Math.abs(actual-n)*2
 scrim.style.opacity=String(still?0:(mobile&&actual>=1?.15:.57)*(1-ease(cut*1.95)))
 const pull=mobile?ease((p-.27)*1.53):v
 const radius=mix(start,R*(mobile?.768:.46),pull)*mix(1,.085,leaving)
 const X=W*mix(.5,center,v)-W*(mobile?0:.18)*leaving
 const Y=mix(.686*H+radius/2.18,H*ay,pull)-H*.14*leaving
 space(earth,X,Y,radius,-22*v-27*leaving,1-ease((p-1.25)/.59))
 if(box(plane,1-ease((p-.55)/.51))){
  plane.style.transform='translate3d('+(W*((mobile?.185:.209)+v*.21))+'px,'+(H*(.552-v*.33))+'px,0) rotate('+(-14*v)+'deg) scale('+(1-v*.62)+')'
 }
 if(box(sun,fade)){sun.style.top=(Y-radius/2.18)+'px';sun.style.left=(X-W*.054*v)+'px'}
 $('#ambient').style.opacity=String(.93*(1-v))
 const k=ease((p-1.05)/.91),q=ease(p-2)
 const sw=R*(mobile?1.12:.722)*mix(1.8,1,k)*(1-.94*q)
 space(sat,W*(mix(-.53,mobile?.52:.257,k)+.22*q),H*(mix(mobile?.51:.87,ay,k)-q*.16),sw,-23+4*k+13*q,ease((p-1.09)/.66)*(1-ease((p-2.29)/.53)))
 const v3=ease((p-2.04)/.94),q3=ease(p-3)
 space(ice,W*(mix(1.49,center,v3)-.28*q3),H*(mix(.05,ay,v3)+.18*q3),R*(mobile?.76:.47)*mix(2.55,1,v3)*(1-q3*.95),15*v3-26,.985*ease((p-2.06)/.65)*(1-ease((p-3.21)/.56)))
 const v4=ease((p-3.04)/.96),q4=ease(p-4)
 const m=mobile?1.67:1
 space(cloud,mix(.48,mobile?.44:.213,v4)*W+(1-v4)*W*.19,H*mix(mobile?.187:.295,ay,v4),m*W*mix(2.2,mobile?.87:.744,v4)*(1-q4*.76),-19+v4*33-q4*16,.9*ease((p-3.02)/.82)*(1-ease((p-4.04)/.76)))
 const v5=ease((p-4.04)/.96)
 space(galaxy,W*mix(1.12,center,v5),H*mix(mobile?.265:.49,ay,v5),mix(1.66*W,R*(mobile?.99:.6),v5),-65+v5*39,ease((p-4.06)/.79))
 space(satellite,W*(mix(mobile?.826:.803,mobile?.157:.498,v)+.12*leaving),H*(mix(mobile?.137:.208,mobile?.29:.27,v)+leaving*.115),unit*(.086+v*.014),4+p*23,1-ease((p-1.23)/.53))
 star.style.transform='scale('+(1.18-p*.033)+') translate3d('+(p*.24)+'%,'+(p*.11)+'%,0)'
 dust.style.transform='translate3d('+(-1.5+Math.sin(p*3)*3)+'%,'+(1.7*Math.cos(p*4))+'%,0) scale('+(1.6-p*.096)+')'
 dust.style.opacity=String(.53+.17*Math.sin(p*4))
}
function update(){if(!ticket)ticket=requestAnimationFrame(paint)}
function size(){
 W=innerWidth;step=sections[0].offsetHeight;H=step;unit=Math.min(innerWidth,innerHeight);mobile=matchMedia('(max-aspect-ratio:1/1)').matches
 stops=sections.map(el=>el.offsetTop)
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
