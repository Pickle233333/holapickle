import './lexicon.js?v=sky5'
const glossary=globalThis.hpSkyTerms
const examples=[["El mar está en calma.", "海面风平浪静。"], ["Me gusta el té con limón.", "我喜欢柠檬茶。"], ["Hoy hay luna llena.", "今天是满月。"], ["Mi casa está cerca.", "我家就在附近。"], ["Esta flor huele bien.", "这朵花真香。"], ["Ya sale el sol.", "太阳出来了。"], ["Caminamos por el bosque.", "我们在林间漫步。"], ["Hay nieve en la montaña.", "山上有雪。"], ["Quiero una naranja.", "我想要一个橙子。"], null, ["¡Hola, luna!", "你好，月亮！"]]
const forms=[
  ['现在时','hablo','hablas','habla','hablamos','habláis','hablan'],
  ['简单过去','hablé','hablaste','habló','hablamos','hablasteis','hablaron'],
  ['将来时','hablaré','hablarás','hablará','hablaremos','hablaréis','hablarán'],
  ['过去未完','hablaba','hablabas','hablaba','hablábamos','hablabais','hablaban']
];
const cols=[0,1,2];
const credits=glossary.filter(a=>a[6]).map(([w,,,,,,name])=>{
  const file=('LL-Q1321 (spa)-'+name+'-'+(w==='hola'?'HOLA':w)+'.wav').replaceAll(' ','_');
  const [type,license]=(name==='GlyphEnjoyer'||name==='CaroEspinoza')?['CC0','publicdomain/zero/1.0']:name==='Precision27'?['CC BY 4.0','licenses/by/4.0']:['CC BY-SA 4.0','licenses/by-sa/4.0'];
  return '<div><a href="https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file)+'" target="_blank" rel="noreferrer">'+w+' · '+name+' ↗</a> <a href="https://creativecommons.org/'+license+'/">'+type+'</a></div>';
});
document.querySelector('#attribution').innerHTML='<p>原录音经剪裁、转码，沿用各自许可。</p>'+credits.join('')+'<a href="https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_ES/davefx/medium">合成语音 · Piper davefx ↗</a>';
const panel=document.querySelector('#panel')
const find=q=>panel.querySelector(q)
const words=new Map(glossary.map(w=>[w[0],w]))
const audio=new Audio()
const cycle=n=>(n%9+9)%9
const link=s=>s.replace(/[a-záéíóúüñ]+/gi,w=>words.has(w.toLowerCase())?'<button lang="es" class="term" data-w="'+w.toLowerCase()+'">'+w+'</button>':w)
let back=[],study=0,question=0,track=0,query='',saved=[],seq=0
try{saved=JSON.parse(localStorage.getItem('hpOrbitWords')||'[]').filter(w=>words.has(w))}catch{}
export function stop(){seq++;audio.pause();audio.onended=null;audio.onerror=null}
function play(w,done){
 stop()
 const token=seq
 audio.src='voice/'+words.get(w)[5]+'.mp3'
 audio.onended=done||null
 function fail(){if(token===seq&&!find('.err'))panel.insertAdjacentHTML('beforeend','<small class="err">暂时无法播放，请重试</small>')}
 audio.onerror=fail;audio.play().catch(fail)
}
function display(html){
 stop()
 panel.innerHTML=html
 panel.closest('dialog').scrollTop=0
}
function entry(w){
 if(back.length&&panel.dataset.active===w){play(w);return}
 const prev=[...panel.childNodes],active=panel.dataset.active
 back.push(()=>{panel.replaceChildren(...prev);panel.dataset.active=active;find(".results")?.refresh()})
 const [,ipa,pos,zh,i]=words.get(w)
 const ex=examples[i]
 display('<div class="big" lang="es">'+link(w)+'</div><small>'+(ipa?'/'+ipa+'/　':'')+link(pos)+'</small><p>'+zh+'</p>'+
  (ex?'<div>'+link(ex[0])+'<p>'+ex[1]+'</p></div>':'')+
  '<div class="row"><button id="prev">返回</button><button id="play">发音</button><button class="cta" id="save"></button></div>')
 panel.dataset.active=w
 find('#prev').onclick=()=>{stop();back.pop()()}
 find('#play').onclick=()=>play(w)
 const save=find('#save')
 function label(){save.textContent=saved.includes(w)?'移出词本':'加入词本'}
 label()
 save.onclick=()=>{
  saved=saved.includes(w)?saved.filter(x=>x!==w):[w,...saved]
  try{localStorage.setItem('hpOrbitWords',JSON.stringify(saved))}catch{}
  label()
 }
}
panel.addEventListener('click',e=>{if(e.target.dataset.w)entry(e.target.dataset.w)})
function studyCard(){
 const [w,ipa,pos,zh]=glossary[study], [sentence,tr]=examples[study]
 display('<div class="big">'+link(w)+'</div><p>'+link(sentence)+'</p><div hidden><strong>'+pos+'　'+zh+'</strong><p>'+tr+'</p></div><div class="row"><button id="play">发音</button><button class="cta" id="next">查看意思</button></div>')
 find('#play').onclick=()=>play(w)
 const btn=find('#next')
 btn.onclick=()=>{
  find('[hidden]').hidden=false
  btn.textContent='下一个'
  btn.onclick=()=>{study=cycle(study+1);studyCard()}
 }
}
function quiz(){
 const [w,,pos,zh]=glossary[question],answers=[question,cycle(question+2),cycle(question+5)]
 answers.unshift(...answers.splice(1+question%3))
 display('<div class="big">'+link(w)+'</div>'+answers.map(i=>'<button data-id="'+i+'">'+glossary[i][3]+'</button>').join('')+'<p role="status"></p>')
 for(const b of panel.querySelectorAll('[data-id]'))b.onclick=()=>{
  if(+b.dataset.id!==question){find('p').textContent='再想一下';return}
  b.classList.add('chosen')
  panel.querySelectorAll('[data-id]').forEach(el=>el.onclick=null)
  find('p').innerHTML=pos+'　'+zh+'　<button>下一题</button>'
  find('p button').onclick=()=>{question=cycle(question+1);quiz()}
 }
}
function listen(){
 const spikes=Array.from({length:132},(_,i)=>'<path transform="rotate('+i*360/132+')" d="M0 -85v-'+(3+10*Math.pow(Math.cos(i*.211),8)+3*Math.sin(i*3)**2)+'"/>').join('')
 display('<div class="dial"><svg viewBox="-100 -100 200 200">'+spikes+'<circle cy="-84" r="3" fill="currentColor"/></svg><button id="play" aria-label="播放发音"><svg><use href="#playSymbol"/></svg></button></div><p role="status"></p><div class="row"><button id="prev" aria-label="上一个">←</button><button id="answer">查看答案</button><button id="next" aria-label="下一个">→</button></div>')
 const ring=find('.dial'),status=find('p')
 function rotate(angle){ring.style.setProperty('--spin',angle+'deg')}
 function mark(){status.textContent=(cycle(track)+1)+' / 9';rotate(track*40)}
 function show(){const [w,,,zh]=glossary[cycle(track)];status.innerHTML=link(w)+'　'+zh}
 function step(n){track+=n;mark();play(glossary[cycle(track)][0],show)}
 mark()
 find('#play').onclick=()=>step(0)
 find('#prev').onclick=()=>step(-1)
 find('#next').onclick=()=>step(1)
 find('#answer').onclick=show
 let x
 ring.onpointerdown=e=>{
  if(e.target.closest('button')||!e.isPrimary)return
  x=e.clientX;ring.setPointerCapture(e.pointerId);ring.classList.add('grab')
 }
 ring.onpointermove=e=>{if(ring.hasPointerCapture(e.pointerId))rotate(track*40+(e.clientX-x)*.68)}
 ring.onpointerup=e=>{
  if(!ring.hasPointerCapture(e.pointerId))return
  ring.classList.remove('grab');step(Math.round((e.clientX-x)/59))
 }
 ring.onpointercancel=()=>{ring.classList.remove('grab');mark()}
}
function compare(){
 display('<div class="big">'+link('hablar')+'</div><table><thead><tr>'+cols.map((col,j)=>'<th><select aria-label="第 '+(j+1)+' 列时态">'+forms.map(([name],i)=>'<option value="'+i+'" '+(i===col?'selected':'')+'>'+name+'</option>').join('')+'</select></th>').join('')+'</tr></thead><tbody>'+[1,2,3,4,5,6].map(row=>'<tr>'+cols.map(i=>'<td><button>'+forms[i][row]+'</button></td>').join('')+'</tr>').join('')+'</tbody></table><small>'+link('yo · tú · él/ella · nosotros · vosotros · ellos')+'</small>')
 panel.querySelectorAll('select').forEach((el,i)=>el.onchange=()=>{cols[i]=+el.value;compare();panel.querySelectorAll('select')[i].focus()})
 panel.querySelectorAll('td button').forEach(el=>el.onclick=()=>{entry(el.textContent);play(el.textContent)})
}
function dictionary(){
 display('<div class="row"><button class="chosen">查词</button><button>我的词本</button></div><input type="search" placeholder="西语或中文" aria-label="查词"><div class="results"></div>')
 let only=false
 const input=find('input'),results=find('.results')
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const refresh=()=>{
  query=input.value
  const q=norm(query.trim())
  const rows=(only?saved.map(w=>words.get(w)):glossary).filter(([w,,,z])=>norm(w).includes(q)||z.includes(q))
  results.innerHTML=rows.map(([w,,,z])=>'<button data-w="'+w+'" class="pair">'+w+'<span>'+z+'</span></button>').join('')||'<small>'+(only?'暂无收藏':'试试 luna')+'</small>'
  results.scrollTop=0
 }
 results.onclick=e=>{if(e.target.tagName==='SPAN')e.target.parentElement.click()}
 input.value=query;input.oninput=refresh
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();results.querySelector('button')?.click()}}
 const toggles=panel.querySelectorAll('.row button')
 toggles.forEach((b,i)=>b.onclick=()=>{only=!!i;toggles.forEach(t=>t.classList.toggle('chosen',t===b));input.value='';refresh()})
 results.refresh=refresh
 refresh()
}
export function start(kind){
 back=[];panel.dataset.active=''
 ;({study:studyCard,review:quiz,listen,verb:compare,sky:dictionary})[kind]()
}