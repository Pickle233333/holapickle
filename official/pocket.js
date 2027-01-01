'use strict'
const pocket=(()=>{
const examples=[["El mar está en calma.", "海面风平浪静。"], ["Me gusta el té con limón.", "我喜欢柠檬茶。"], ["Hoy hay luna llena.", "今天是满月。"], ["Mi casa está cerca.", "我家就在附近。"], ["Esta flor huele bien.", "这朵花真香。"], ["Ya sale el sol.", "太阳出来了。"], ["Caminamos por el bosque.", "我们在林间漫步。"], ["Hay nieve en la montaña.", "山上有雪。"], ["Quiero una naranja.", "我想要一个橙子。"], null, ["¡Hola, luna!", "你好，月亮！"]]
const forms=[
  ['现在时','hablo','hablas','habla','hablamos','habláis','hablan'],
  ['简单过去','hablé','hablaste','habló','hablamos','hablasteis','hablaron'],
  ['将来时','hablaré','hablarás','hablará','hablaremos','hablaréis','hablarán'],
  ['过去未完','hablaba','hablabas','hablaba','hablábamos','hablabais','hablaban']
];
const cols=[0,1,2];

const $=q=>document.querySelector(q)
const phone=$('#handset'), lesson=$('#lesson'),drawer=$('#drawer')
const words=new Map(globalThis.hpSkyTerms.map(w=>[w[0],w]))
examples.push(['Nos vemos mañana.','我们明天见。'],['Trabajo por la mañana.','我上午工作。'])
for(const word of [
 ['mañana','maˈɲana','副词 · 阴性名词','明天，早晨',11],
 ['nos','nos','代词','我们',11],
 ['vemos','ˈbemos','动词 · ver','我们看见，见面',11],
 ['trabajo','tɾaˈβaxo','动词 · trabajar','我工作',12]
]) words.set(word[0],word)
const deck=['hola','luna','sol','mar','flor','casa','limón','bosque','naranja','montaña','mañana']
let page=-1, position=0, revealed=false, last='', saved=[],quiz=0, turn=0,selected='',previous
try{
 saved=JSON.parse(localStorage.getItem('hpOrbitWords')||'[]').filter(w=>words.has(w))
 const state=JSON.parse(localStorage.getItem('hpPocket')||'{}')
 position=Math.max(0,deck.indexOf(state.word))
 revealed=!!state.shown
 if(deck.includes(state.last))last=state.last
}catch{}
function store(){
 try{
  localStorage.setItem('hpOrbitWords',JSON.stringify(saved))
  localStorage.setItem('hpPocket',JSON.stringify({word:deck[position],shown:revealed,last}))
 }catch{}
}
function tokens(text){
 return text.replace(/[a-záéíóúüñ]+/gi,s=>words.has(s.toLowerCase())?'<button lang="es" data-lookup="'+s.toLowerCase()+'">'+s+'</button>':s)
}
function sentence(i,translation=true){
 const pair=examples[i]
 return !pair?'':'<div class="sentence"><p lang="es">'+tokens(pair[0])+'</p>'+(translation?'<small>'+pair[1]+'</small>':'')+'</div>'
}
function entry(key){
 const [word,,pos,zh,i]=words.get(key)
 return '<div class="meaning"><small>'+pos+'</small><strong>'+zh+'</strong>'+sentence(i)+(word==='mañana'?sentence(12):'')+'</div>'
}
const action=(act,title)=>'<button class="pill" data-act="'+act+'">'+title+'</button>'
function face(key){
 const [word,ipa]=words.get(key)
 return '<div class="face"><b lang="es" style="font-size:'+Math.min(21,129/word.length)+'cqw">'+word+'</b>'+(ipa?'<small>/'+ipa+'/</small>':'')+'</div>'
}
function learn(){
 const key=deck[position]
 return '<div class="studyCard"><div class="level">A1 '+[0,1,2].map(i=>'<i class="'+(i<=position%3?'on':'')+'"></i>').join('')+'</div>'+face(key)+
 (revealed?entry(key):sentence(words.get(key)[4],false))+'</div>'+
 (revealed?action('next','认识，下一词'):action('show','查看意思'))
}
function exercise(){
 const answer=quiz%deck.length
 const options=[answer,(answer+2)%deck.length,(answer+5)%deck.length]
 options.unshift(...options.splice(3-(answer+1)%3))
 return '<div class="question">'+face(deck[answer])+options.map(n=>'<button data-choice="'+n+'">'+words.get(deck[n])[3]+'</button>').join('')+'</div><div id="response" aria-live="polite"></div>'
}
const track=['luna','sol','mar','casa','flor','limón','bosque','montaña']
const wave=i=>'<svg viewBox="0 0 144 42" aria-hidden="true">'+Array.from({length:31},(_,j)=>{
 const h=1+Math.sin(j*Math.PI/30)**.55*(5+12*Math.cos(i+j*.42)**2)
 return '<path style="animation-delay:-'+(j*.061)+'s" d="M'+(j*4.5+4)+' '+(21-h)+'v'+h*2+'"/>'
}).join('')+'</svg>'
const station=$('#stagePhone')
function halo(front){
 const div=document.createElement('div')
 div.className='halo '+(front?'front':'back')
 div.setAttribute('aria-hidden','true')
 div.hidden=true
 const curve='M-285 0A285 81 0 0 '+(front?0:1)+' 285 0'
 div.innerHTML='<svg viewBox="-300 -120 600 240" preserveAspectRatio="none" style="width:100%;height:100%;overflow:visible"><g transform="rotate(-10)"><path class="band" d="'+curve+'"/>'+Array.from({length:16},(_,j)=>'<path class="bar" d="'+Array.from({length:13},(_,i)=>{let r=2+(4+6*Math.cos(i*.71+j)**2)*Math.sin(i*Math.PI/12);return 'M'+(i-6)*5+' '+(-r)+'v'+(2*r)}).join('')+'"/>').join('')+'<path class="grip" d="'+curve+'"/></g></svg>'
 station.append(div)
 return {div,bars:[...div.querySelectorAll('.bar')]}
}
const front=halo(true),back=halo(false)
let audioIndex=0,spin=0,running=0,dialDrag=null,audioHint='',utter
const number=()=>((turn%8)+8)%8
function wheel(){
 return '<div class="earCap">盲听</div><div class="strip">'+wave(0)+wave(1)+'<button data-act="listen" aria-label="听西语发音"></button>'+wave(3)+wave(4)+'</div><div class="earStep" aria-live="polite"></div><div class="stepper"><button aria-label="上一词" data-act="prev">‹</button><button class="dotstrip" aria-label="拖动切换听写词" style="width:31cqw;background:none">'+('<i></i>'.repeat(8))+'</button><button aria-label="下一词" data-act="forward">›</button></div>'+action('answer','揭晓答案')
}
function frame(ts){
 running=0
 if(page!==3||document.hidden)return
 const stop=document.documentElement.classList.contains('still')
 const dt=Math.min(50,Math.max(0,ts-audioIndex));audioIndex=ts
 if(!stop&&!dialDrag)spin+=dt*.00028
 let angle=spin-turn*Math.PI/8
 for(let i=0;i<16;i++){
  let a=i*Math.PI/8+angle,k=Math.cos(a),j=k>=0?front:back,bar=j.bars[i],other=(k>=0?back:front).bars[i]
  if(other.style.display!=='none')other.style.display='none'
  if(bar.style.display)bar.style.display=''
  const x=285*Math.sin(a),y=81*k,scale=.61+.33*k
  bar.setAttribute('transform','translate('+x+' '+y+') rotate('+(-16*Math.sin(a))+') scale('+scale+')')
  const key=k>.964?'bar gold':'bar'
  if(bar.getAttribute('class')!==key)bar.setAttribute('class',key)
  bar.style.opacity=.7+.3*k
 }
 if(!stop)running=requestAnimationFrame(frame)
}
function tick(){if(!running&&page===3)running=requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',tick)
new MutationObserver(tick).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
function silent(){
 if(utter){speechSynthesis.cancel();utter=null}
 $('.strip button')?.classList.remove('playing')
}
function rotate(step){
 silent();turn+=step
 const n=number()
 $('.strip button').innerHTML=wave(n)
 $('.strip button').setAttribute('aria-label','听西语发音')
 $('.earStep').textContent=(n+1)+' / '+track.length
 document.querySelectorAll('.dotstrip i').forEach((b,i)=>b.classList.toggle('on',i===n))
 $('.pill').textContent='揭晓答案'
 $('.pill').dataset.act='answer'
 tick()
}
function speak(){
 silent()
 const synth=window.speechSynthesis,voice=synth?.getVoices().find(v=>v.localService&&/^es[-_]/i.test(v.lang))
 if(!voice){answer();$('.earStep').textContent='无本地语音';return}
 utter=new SpeechSynthesisUtterance(track[number()]);utter.lang=voice.lang;utter.voice=voice;utter.rate=.88
 $('.strip button').classList.add('playing')
 utter.onend=utter.onerror=e=>{if(e.target===utter){utter=null;$('.strip button')?.classList.remove('playing')}}
 synth.speak(utter)
}
function answer(){
 silent()
 const word=track[number()]
 $('.strip button').innerHTML='<b>'+word+'</b><small>'+words.get(word)[3].split('，')[0]+'</small>'
 $('.pill').dataset.act='forward'
 $('.pill').textContent='下一题'
}
let dragged=false
station.addEventListener('pointerdown',e=>{
 if(page!==3||e.button||!e.isPrimary||!drawer.hidden)return
 const dial=e.target.closest('.halo,.strip,.dotstrip')
 if(!dial)return
 const v=dial.matches('.strip'),dot=dial.matches('.dotstrip')
 dialDrag={id:e.pointerId,turn,x:e.clientX,y:e.clientY,v,dot,dial,step:Math.max(15,dial.clientWidth/(dot?8:v?5:11)),initial:spin}
 dragged=false
 if(!v)dial.setPointerCapture(e.pointerId)
})
station.addEventListener('pointermove',e=>{
 const d=dialDrag
 if(!d||d.id!==e.pointerId||page!==3)return
 const delta=(d.v?d.y-e.clientY:d.dot?e.clientX-d.x:d.x-e.clientX)
 if(!dragged&&Math.abs(delta)<5)return
 dragged=true
 d.dial.setPointerCapture(e.pointerId)
 const f=delta/d.step,n=Math.round(f)
 spin=d.initial-(f-n)*Math.PI/8
 if(turn!==d.turn+n)rotate(d.turn+n-turn)
 tick()
})
for(const type of ['pointercancel','pointerup','lostpointercapture'])station.addEventListener(type,e=>{
 const d=dialDrag
 if(!d||d.id!==e.pointerId)return
 dialDrag=null
 if(!dragged&&type==='pointerup'&&d.dot){
  const r=d.dial.getBoundingClientRect()
  rotate(Math.max(0,Math.min(7,Math.floor((e.clientX-r.left)*8/r.width)))-number())
 }
 spin=d.initial
 tick()
})
function compare(){
 let rows='<div class="verbName">hablar <small>说话</small></div><div class="tenses">'
 cols.forEach((v,j)=>{
  rows+='<select aria-label="第'+(j+1)+'列时态" data-col="'+j+'">'+forms.map(([label],i)=>'<option value="'+i+'" '+(v===i?'selected':'')+'>'+label+'</option>').join('')+'</select>'
 })
 ;['yo','tú','él / ella','nosotros','vosotros','ellos / ellas'].forEach((s,i)=>{
  rows+='<small>'+s+'</small>'+cols.map(n=>tokens(forms[n][i+1])).join('')
 })
 return rows+'</div>'
}
lesson.addEventListener('change',e=>{
 const node=e.target
 if(!node.matches('select'))return
 const j=Number(node.dataset.col),n=Number(node.value),other=cols.indexOf(n)
 if(other!==-1)cols[other]=cols[j]
 cols[j]=n
 const table=lesson.querySelector('.tenses')
 lesson.querySelectorAll('select').forEach((select,k)=>select.value=String(cols[k]))
 table.querySelectorAll('button').forEach((button,k)=>{
  const word=forms[cols[k%3]][Math.floor(k/3)+1]
  button.textContent=word
  button.dataset.lookup=word
 })
})
function constellation(){
 const coords=[[20,12],[64,20],[35,42],[79,57],[22,73],[58,87]]
 return '<input type="search" aria-label="搜索体验词库" placeholder="搜索西语或中文" autocomplete="off"><div class="skyWords"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M20 12L64 20 35 42 79 57 58 87 22 73 35 42"/></svg>'+
 coords.map(([x,y],i)=>'<button class="'+(selected===deck[i]?'lit':'')+'" style="left:'+x+'%;top:'+y+'%" data-star="'+deck[i]+'">'+deck[i]+'</button>').join('')+'</div><div class="searchList" hidden></div>'
}
const list=items=>items.map(key=>'<button class="wordRow" data-lookup="'+key+'"><b>'+key+'</b><span>'+words.get(key)[3]+'</span></button>').join('')
lesson.addEventListener('input',e=>{
 if(!e.target.matches('input[type=search]'))return
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const q=norm(e.target.value.trim())
 $('.skyWords').hidden=!!q
 const results=$('.searchList')
 results.hidden=!q
 if(q)results.innerHTML=list([...words.keys()].filter(w=>norm(w).includes(q)||words.get(w)[3].includes(q)))||'<p>体验词库中暂无此词</p>'
})

function close(){
 if(page===3)for(const a of [front,back])a.div.hidden=false
 drawer.hidden=true
 drawer.innerHTML=''
 for(const el of phone.querySelectorAll('.appbar,#lesson,.tabs'))el.inert=false
 if(previous?.isConnected)previous.focus({preventScroll:true})
 previous=null
}
function sheet(key){
 if(drawer.hidden)previous=document.activeElement
 for(const el of phone.querySelectorAll('.appbar,#lesson,.tabs'))el.inert=true
 const content=key?face(key)+entry(key)+action('save',saved.includes(key)?'移出词本':'加入词本'):
 '<h3>我的词本</h3>'+(list(saved)||'<p>轻点例句里的词，就能收藏。</p>')
 drawer.innerHTML='<div class="paper" role="dialog" aria-label="'+(key||'我的词本')+'"><button data-act="close" aria-label="关闭"><svg><use href="#close"/></svg></button>'+content+'</div>'
 drawer.dataset.key=key||''
 for(const a of [front,back])a.div.hidden=true
 drawer.hidden=false
 drawer.querySelector('button').focus({preventScroll:true})
}
function render(){
 lesson.innerHTML=[learn,()=>'<div class="morning">'+face('mañana')+'<strong>明天</strong>'+sentence(11)+'<strong>早晨</strong>'+sentence(12)+'</div>',exercise,wheel,compare,constellation][page]()
 if(page===3)rotate(0)
 lesson.className='part'+page
}
function open(i){
 if(i===page)return
 if(!drawer.hidden)close()
 if(page===3)silent()
 page=i
 dialDrag=null
 for(const a of [front,back])a.div.hidden=i!==3
 if(i===3)window.speechSynthesis?.getVoices()
 if(i===2)quiz=Math.max(0,deck.indexOf(last||deck[position]))
 phone.classList.toggle('night',i===5||i===3)
 for(const el of phone.querySelectorAll('.tabs button'))el.classList.toggle('active',Number(el.dataset.page)===[0,0,2,2,0,5][i])
 render()
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!drawer.hidden)close()})
document.addEventListener('click',e=>{
 if(e.target===drawer){close();return}
 const btn=e.target.closest('button')
 if(!btn)return
 const {lookup,act,choice,star,page:target}=btn.dataset
 if(lookup&&words.has(lookup))return sheet(lookup)
 if(!phone.contains(btn))return
 if(target!==undefined)return navigate(+target)
 if(btn.id==='mine')return sheet()
 if(star){
  if(selected===star)return sheet(star)
  selected=star
  $('#sky .hint').textContent='再点一下，查词。'
  lesson.querySelector('.lit')?.classList.remove('lit')
  btn.classList.add('lit')
  return
 }
 if(choice!==undefined){
  if(+choice!==quiz%deck.length){
   btn.disabled=true
   $('#response').textContent='再试一次'
  }else{
   btn.classList.add('correct')
   lesson.querySelectorAll('[data-choice]').forEach(b=>b.disabled=true)
   $('#response').innerHTML=action('again','答对了，下一题')
  }
  return
 }
 switch(act){
  case 'show':
   revealed=true;last=deck[position];store();render()
   break
  case 'next':revealed=false;last=deck[position];position=(position+1)%deck.length;store();render();break
  case 'close':close();break
  case 'save':{
   const key=drawer.dataset.key
   saved=saved.includes(key)?saved.filter(w=>w!==key):[key,...saved]
   store()
   btn.textContent=saved.includes(key)?'移出词本':'加入词本'
   break
  }
  case 'again':quiz++;render();break
  case 'prev':rotate(-1);break
  case 'forward':rotate(1);break
  case 'listen':if(!dragged||e.detail===0)speak();break
  case 'answer':answer();break

 }
})
// Keep one handset on stage, and let scroll drive its camera, tilt and framing.
function pose(p,still,w,h){
 const portrait=w<=h
 const n=Math.floor(p),u=p-n,t=u*u*(3-2*u),pulse=still?0:Math.sin(Math.PI*t)
 const side=i=>i===2||i===4?29:71
 const x=portrait?50:side(n)+(side(n+1)-side(n))*t
 const first=n===0?1-t:0
 const y=(portrait?55.5:51)+first*100
 phone.inert=page===0
 phone.style.visibility=p<.12?'hidden':'visible'
 if(page===3){
  const distance=Math.abs(p-3),spread=still?1:Math.max(0,1-distance*2)
  for(const a of [front,back]){
   a.div.style.left=x*w/100+'px'
   a.div.style.top=(y/100-.013)*h+'px'
   a.div.style.opacity=spread
   a.div.style.transform='translate(-50%,-50%) scale('+(.38+.62*spread)+')'
  }
 }
 const yaw=still?0:-10*first+(n%2?1:-1)*pulse*23
 const z=still?0:4*first-3*pulse
 const k=portrait?1-.15*first+.035*pulse:1+.085*pulse
 phone.style.transform='translate3d('+x*w/100+'px,'+y*h/100+'px,0) translate(-50%,-50%) perspective(1100px) rotateY('+yaw+'deg) rotateZ('+z+'deg) scale('+k+')'
}
return {open,pose}
})()
