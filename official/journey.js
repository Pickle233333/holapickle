'use strict'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const root=document.documentElement,sections=all('main section'),cards=all('.copy'),topLinks=all('#chapters a')
const scene=$('.universe')
const track=$('.track'),counter=$('.counter'),index=counter.querySelector('b'),jump=$('#explore'),browse=$('#browse'),bar=$('header')
const glints=$('#glints')
for(const [i,[x,y,xm,ym]] of [[17,41,14,35],[72,28,65,28],[84,35,86,24],[32,68,21,70]].entries()){
 const point=document.createElement('i')
 point.style.cssText='--x:'+x+'%;--y:'+y+'%;--xm:'+xm+'%;--ym:'+ym+'%;--lag:-'+(i*1.23)+'s'
 glints.append(point)
}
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
 $('meta[name=theme-color]').content=dawn?'#326dc0':'#0c1226'
}
themes()
$('#theme').onclick=()=>{
 const on=root.classList.toggle('dawn');themes();update()
 try{localStorage.hpSkyNight=on?'0':'1'}catch{}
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
// Small sprite atlas. Render independent depth layers, only on scroll and resize.
const path=$('#voyage'),sky=path.getContext('2d'),images={}
for(const name of ['evening','jupiter','galaxy']){
 const im=images[name]=new Image()
 im.onload=update
 im.src='assets/skyline/'+name+'.webp'
}
const tiles={
 amber:[24,16,1488,334],cream:[24,381,1488,309],
 moon:[98,776,216,220],earth:[473,776,216,220],
 mars:[847,776,216,220],neptune:[1222,776,216,220]
}
const daytime=[[50,109,192],[41,93,171],[38,73,143],[32,54,110],[24,38,80],[16,25,54]]
const night=[[12,18,38],[10,17,35],[9,15,30],[9,13,25],[8,11,20],[6,8,16]]
const route=['earth','moon','mars','jupiter','neptune','galaxy']
let seed=247
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const dotsInSky=Array.from({length:158},(_,i)=>{
 const a=random()*Math.PI*2
 return {x:Math.cos(a),y:Math.sin(a),z:random(),shine:i%19===0,alpha:random()*.46+.35}
})
function fly(p){
 if(!sky)return
 const w=path.width,h=path.height,day=root.classList.contains('dawn')
 const scale=mobile?Math.min(w,h*.63):Math.min(w,h*1.52)
 const i=Math.min(4,Math.floor(p)),t=ease(p-i),colors=day?daytime:night
 const color=colors[i].map((v,k)=>Math.round(mix(v,colors[i+1][k],t)))
 sky.globalAlpha=1
 sky.fillStyle='rgb('+color.join(',')+')'
 sky.fillRect(0,0,w,h)
 sky.imageSmoothingEnabled=false
 function stamp(name,cx,cy,width,alpha=1){
  const crop=tiles[name],im=images[crop?'evening':name]
  if(!im.naturalWidth||width<1||alpha<.005)return
  const [sx,sy,sw,sh]=crop||[0,0,im.naturalWidth,im.naturalHeight]
  const size=Math.round(width),height=Math.round(size*sh/sw)
  sky.globalAlpha=clamp(alpha)
  sky.drawImage(im,sx,sy,sw,sh,Math.round(w*cx-size/2),Math.round(h*cy-height/2),size,height)
 }
 // Very little sky texture over the landing page. At altitude only a few more stars emerge.
 const travel=Math.sin(Math.PI*p)**4
 sky.fillStyle='#fff6e8'
 for(let k=0;k<(mobile?85:158);k++){
  const d=dotsInSky[k],q=(d.z+p*.434)%1
  const r=.11+q*q*.74,px=Math.round((.5+d.x*r)*w),py=Math.round((.46+d.y*r)*h)
  if(px<0||px>w||py<0||py>h)continue
  const central=px>w*.21&&px<w*.79&&py>h*.32&&py<h*.73
  const visible=k<(mobile?17:32)?1:ease((p-.12-k*.006)/.95)
  if(!visible)continue
  const caption=mobile?py>h*.54&&py<h*.85:py>h*.29&&py<h*.73
  sky.globalAlpha=d.alpha*visible*Math.sin(q*Math.PI)*mix(central?.08:.65,caption?.36:1,ease(p))
  sky.fillRect(px,py,1,1)
  if(d.shine&&q>.29){
   sky.fillRect(px-1,py,3,1)
   sky.fillRect(px,py-1,1,3)
  }
  if(travel>.3&&q>.48){
   sky.globalAlpha*=.54*travel
   sky.fillRect(Math.round(px-d.x),Math.round(py-d.y),1,1)
  }
 }
 // Each chapter shares the same two worlds with its neighbour. Their apparent
 // sizes and positions vary continuously as the visitor flies by in either direction.
 function world(n){
  const age=p-n,side=n%2?1:-1
  if(age<=-1.02||age>=1.96)return
  const approaching=age<0,passing=ease(age*1.42),leaving=ease((age-1)*2.75)
  const mainX=mobile?.50:.5+side*.214,mainY=mobile?.294:.494
  const size=(n===5?(mobile?.83:.47):[0,.284,.262,.318,.276][n]*(mobile?1.89:1))*scale
  if(approaching){
   const close=ease(1+age)
   if(n===1){
    const moonX=mobile?.738:.786,moonY=mobile?.268:.327
    stamp('moon',mix(moonX,mainX,close),mix(moonY,mainY,close),mix(scale*(mobile?.091:.062),size,close*close),.84+.16*close)
   }else{
    // The old caption may still be visible as a wheel gesture settles.
    // Stay above it until the new text has appeared on the opposite side.
    const arrive=ease((age+.51)/.51)
    const cx=mix(.5+side*(mobile?.305:.094),mainX,mobile?close:arrive)
    const cy=mix(mobile?.333:.205,mainY,arrive)
    stamp(route[n],cx,cy,size*(.027+.244*close+.729*arrive),ease((close-.085)/.36))
   }
   return
  }
  const retreatX=mobile?.50+side*.337:.5+side*.27
  const retreatY=mobile?.177:.18
  const x=mix(mainX,retreatX,passing)+side*leaving*.092
  const y=mix(mainY,retreatY,passing)-leaving*.11
  const distance=1/(1+(mobile?5.8:6.5)*ease(age))
  stamp(route[n],x,y,size*distance*(1-.78*leaving),(1-.28*passing)*(1-leaving))
 }
 if(p<1.86){
  const behind=ease((p-1)*2.75),rise=ease((p-.4)/.6)
  stamp('earth',mobile?.148:.543,mix(.86,mobile?.44:.718,rise)-.13*behind,scale*mix(.14,mobile?.085:.052,rise)*(1-.8*behind),ease((p-.57)/.3)*.87*(1-behind))
 }
 for(let n=1;n<=5;n++)world(n)
 // The closer a cloud is, the sooner the camera passes it.
 function clouds(name,centre,width,top,alpha){
  const height=width*tiles[name][3]/tiles[name][2]
  if(top>=1||alpha<.004)return
  stamp(name,centre,top+height/(2*h),width,alpha*(day?1:.50))
 }
 if(p<1.19){
  const a=ease(p/1.19),b=ease(p/.92),c=ease(p/.61)
  const breadth=Math.max(w*1.12,h*1.27)
  const ratio=breadth/w
  const base=h<245?.772:.741
  if(!mobile){
   const distant=Math.max(w*1.04,h*1.25)
   clouds('cream',.5,distant,Math.max(.705,1-.204*distant/h)+.31*a,.62*(1-a))
  }
  clouds('amber',.267+ratio*.208-.15*a,breadth*(1+a*.28),base+.274*a,1)
  clouds('cream',.912-ratio*.36+.28*b,breadth*(1.09+.42*b),base+.018+.264*b,1)
  clouds('cream',.5-ratio*(mobile?.236:.518)-.48*c,breadth*(1.52+c*.73),.85+.17*c,.99)
 }
 sky.globalAlpha=1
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
 root.classList.toggle('low',p<.25)
 glints.style.opacity=String(1-ease(p/.68))
 glints.hidden=p>=.68
 fly(p)
}

function update(){if(!ticket)ticket=requestAnimationFrame(paint)}
function size(){
 W=innerWidth;step=sections[0].offsetHeight;H=step;mobile=matchMedia('(max-aspect-ratio:1/1)').matches
 stops=sections.map(el=>el.offsetTop)
 const scale=Math.min(.57,(mobile?454:706)/Math.max(W,H))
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
 pen.fillStyle='#fff';pen.globalAlpha=clamp(energy*4)
 for(let k=0;k<points.length;k+=4){
  const a=points[k],r=points[k+1],z=points[k+2]
  const dist=r*(1-progress)+swell*(.2+r)
  const theta=a+progress*(5.7-2*r)+age*.00065
  const dx=x+Math.cos(theta)*dist*y*1.22,dy=y+Math.sin(theta)*dist*y*(1-.79*swell)
  const id=k>>2
  if(id%4===0){
   pen.fillStyle=id%8?'#d3dafa':'#ffe7b8'
   const side=Math.max(1,Math.round(z*(1+swell))),l=side*2
   const px=Math.floor(dx),py=Math.floor(dy+swell*age*.055)
   pen.fillRect(px,py,l,side);pen.fillRect(px-1,py+side,l,side)
   pen.fillStyle='#fff'
  }else pen.fillRect(Math.floor(dx),Math.floor(dy),Math.ceil(z),Math.ceil(z))
 }
 const sunSize=(4+12*progress+28*swell)*endFade
 pen.globalAlpha=clamp(energy*5)
 for(let row=-6;row<=6;row++){
  const block=Math.max(1,Math.round(sunSize/6)),width=Math.round(Math.sqrt(39-row*row))
  pen.fillStyle='#fff1bf';pen.fillRect(x-width*block,y+row*block,2*width*block,block)
  pen.fillStyle='#fff';pen.fillRect(x-(width-2)*block,y+row*block,2*(width-2)*block,block)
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
