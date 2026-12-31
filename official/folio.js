'use strict';
const $=s=>document.querySelector(s);
const root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const cycle=(i,n=prints.length)=>(i%n+n)%n;
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
function updateTheme(){
  const night=root.classList.contains('night');
  $('#theme').innerHTML=icon(night?'sun':'moon');
  $('#theme').ariaLabel=night?'切换到浅色':'切换到深色';
  $('meta[name=theme-color]').content=night?'#121212':'#faf9f6';
}
updateTheme();
$('#theme').onclick=()=>{
  const change=()=>{
    root.classList.toggle('night');updateTheme();
    try{localStorage.setItem('hpSkyNight',root.classList.contains('night')?'1':'0')}catch{}
  };
  if(!document.startViewTransition||reduced.matches)return change();
  const r=$('#theme').getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  const radius=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),innerHeight-y));
  document.startViewTransition(change).ready.then(()=>{
    const clipPath=[0,radius].map(n=>'circle('+n+'px at '+x+'px '+y+'px)');
    root.animate({clipPath},{duration:570,easing:'ease-in-out',pseudoElement:'::view-transition-new(root)'});
  }).catch(()=>{});
};
let toastTimer,utter;
function notify(s){
  $('#toast').textContent=s;clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('#toast').textContent='',3800);
}
function stopVoice(){
  utter=null;
  if('speechSynthesis' in window)speechSynthesis.cancel();
}
function speak(w,done=()=>{}){
  stopVoice();
  const fail=()=>{notify('当前浏览器无法播放西语，请检查系统语音或在 App 内试听。');done()};
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return fail();
  const u=utter=new SpeechSynthesisUtterance(w);
  u.lang='es-ES';u.rate=.88;
  u.onend=()=>{if(u===utter){utter=null;done()}};
  u.onerror=()=>{if(u===utter){utter=null;fail()}};
  speechSynthesis.speak(u);
  setTimeout(()=>{if(u===utter&&!speechSynthesis.speaking&&!speechSynthesis.pending&&u.onend){u.onend();utter=null}},4200);
}
// One small static grain tile, shared by all nine cards.
const grain=document.createElement('canvas');
grain.width=grain.height=128;
const ink=grain.getContext('2d'),tex=ink.createImageData(128,128);
for(let i=0;i<tex.data.length;i+=4){
  const c=Math.random()*256;
  tex.data.set([c,c,c,255],i);
}
ink.putImageData(tex,0,0);
root.style.setProperty('--grain','url('+grain.toDataURL()+')');
const fan=$('#fan'),stage=$('.stage'),intro=$('.intro'),controls=$('.controls'),scrollLink=$('.scroll'),copy=$('.bookcopy');
let position=0,target=0,selected=0,press=null,raf=0,last=0,progress=0;
let cw,width,height,mobile,step,topOffset;
const tiles=prints.map((p,i)=>{
  const el=document.createElement('button');
  el.className='print';el.style.color=p.fg;
  el.innerHTML=p.art+'<strong lang="es">'+p.word+'</strong><span>'+p.pos+'　'+p.zh+'</span>';
  el.ariaLabel=p.word+'，'+p.zh;
  el.onclick=()=>{
    if(ignore)return;
    const diff=cycle(i-cycle(target)+4)-4;
    if(!diff)speak(p.word);else choose(target+diff);
  };
  fan.append(el);return el;
});
function sample(){
  const p=prints[selected];
  $('#sample').innerHTML='<div class="samplehead"><strong lang="es">'+p.word+'</strong><span>'+p.pos+' '+p.zh+'</span><button class="round" aria-label="朗读例句">'+icon('sound')+'</button></div><p lang="es">'+p.example+'</p><small>'+p.translation+'</small>';
  $('#sample button').onclick=()=>speak(p.example);
}
function choose(n){
  target=Math.round(n);selected=cycle(target);sample();schedule();
}
function schedule(){if(!raf)raf=requestAnimationFrame(paint)}
function measure(){
  cw=tiles[0].offsetWidth;width=stage.clientWidth;height=stage.clientHeight;
  mobile=width<=780;step=mobile?.61*cw:Math.min(.78*cw,width/7.7);
  topOffset=(mobile?.29+.48*.46:.32+.49*.46)*height;
  schedule();
}
function paint(time){
  raf=0;
  const dt=clamp(time-last,1,34);last=time;
  const ratio=reduced.matches?0:clamp(scrollY/height);
  progress=ratio*ratio*(3-2*ratio);
  const fade=clamp(1-progress*2.6);
  if(!press?.moving){
    position+=(target-position)*(reduced.matches?1:1-Math.exp(-dt/78));
    if(Math.abs(position-target)>.001)schedule();else position=target;
  }
  const t=progress;
  for(const el of [intro,controls,scrollLink]){
    el.style.opacity=fade;el.inert=fade<.3;
  }
  intro.style.transform='translateY('+(-70*t)+'px)';
  copy.style.opacity=reduced.matches?1:clamp((t-.42)/.48);
  copy.inert=!reduced.matches&&t<.62;
  copy.style.translate=reduced.matches?'none':(mobile?'0 '+(1-t)*70+'px':(t-1)*65+'px 0');
  if(!reduced.matches)fan.style.transform='translateY('+(mobile?(height*.285-topOffset)*t:0)+'px)';
  else fan.style.transform='none';
  tiles.forEach((el,i)=>{
    const d=cycle(i-position+4.5)-4.5,a=Math.abs(d);
    const x=d*step,arc=cw*(mobile?.078:.052)*d*d,ang=d*(mobile?12:8.2);
    const scale=1-.044*Math.min(a,1)-.022*a;
    const endX=mobile?d*cw*.36:width*.235+d*cw*.225;
    const endY=mobile?(a*.052*height*.42):(cw*.21*d+cw*.065);
    const rotation=mobile?d*9:9+d*4;
    const k=mobile?.66-.038*a:1.06-.073*a;
    el.style.transform='translate(-50%,-50%) translate3d('+(x+(endX-x)*t)+'px,'+(arc+(endY-arc)*t)+'px,0) rotate('+(ang+(rotation-ang)*t)+'deg) scale('+(scale+(k-scale)*t)+')';
    el.style.zIndex=Math.round(100-10*a);
    el.style.opacity=clamp((4.5-a)*3);
    el.tabIndex=i===selected?0:-1;
    el.setAttribute('aria-pressed',String(i===selected));
  });
}
let ignore=false;
fan.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  press={id:e.pointerId,x:e.clientX,y:e.clientY,start:position,moving:false};
  ignore=false;
});
fan.addEventListener('pointermove',e=>{
  if(!press||e.pointerId!==press.id)return;
  const dx=e.clientX-press.x,dy=e.clientY-press.y;
  if(!press.moving){
    if(Math.abs(dx)<6||Math.abs(dy)>Math.abs(dx))return;
    press.moving=ignore=true;fan.setPointerCapture(e.pointerId);
  }
  position=press.start-dx/(step*(1-.38*progress));schedule();
});
function endDrag(e){
  if(!press||press.id!==e.pointerId)return;
  if(press.moving)choose(position);
  press=null;setTimeout(()=>ignore=false,40);
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(ev,endDrag);
window.addEventListener('resize',measure);reduced.addEventListener('change',measure);
window.addEventListener('scroll',()=>{if(scrollY<height+100||progress!==1)schedule()},{passive:true});
$('#prev').onclick=()=>choose(target-1);
$('#nextCard').onclick=()=>choose(target+1);
$('#read').onclick=()=>speak(prints[selected].word);
$('.stage').onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();choose(target+(e.key==='ArrowLeft'?-1:1));tiles[selected].focus({preventScroll:true});
  }
};
sample();measure();

const demo=$('#demo');
let question=0,track=0;
function quiz(){
  const p=prints[question];
  const answers=[question,cycle(question+3),cycle(question+5)];
  answers.unshift(...answers.splice((question+1)%3));
  demo.innerHTML='<small>选中文释义　'+(question+1)+' / 9</small><h3 lang="es">'+p.word+'</h3>'+
    answers.map(i=>'<button class="choice" data-id="'+i+'">'+prints[i].zh+'</button>').join('')+
    '<div class="result" role="status"></div><button class="pill" disabled>下一题</button>';
  const next=$('#demo .pill');
  next.style.opacity='.35';
  demo.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{
    const ok=+b.dataset.id===question;
    b.classList.add(ok?'yes':'no');
    $('.result').textContent=ok?'正确　'+p.pos+' '+p.zh:'再想一下';
    if(ok){
      demo.querySelectorAll('.choice').forEach(b=>b.disabled=true);
      next.disabled=false;next.style.opacity='1';
    }
  });
  next.onclick=()=>{question=cycle(question+1);quiz()};
}
function listen(auto=false){
  const p=prints[track];
  demo.innerHTML='<small>盲听　'+(track+1)+' / 9</small><div id="wheel">'+[-2,-1,0,1,2].map(d=>'<button class="'+(d?'':'current')+'" aria-label="'+(d?'切换到第 '+(cycle(track+d)+1)+' 个词':'播放')+'">'+icon('sound')+'</button>').join('')+'</div><button class="pill">查看答案</button>';
  const wheel=$('#wheel'),active=$('#wheel .current');
  const reveal=()=>{active.classList.remove('playing');active.textContent=p.word+' · '+p.zh};
  const play=()=>{active.innerHTML=icon('sound');active.classList.add('playing');speak(p.word,reveal)};
  const move=d=>{track=cycle(track+d);listen(true)};
  Array.from(wheel.children).forEach((b,i)=>b.onclick=()=>i===2?play():move(i-2));
  let y;
  wheel.onpointerdown=e=>{y=e.clientY};
  wheel.onpointerup=e=>{if(Math.abs(y-e.clientY)>22)move(y>e.clientY?1:-1)};
  $('#demo .pill').onclick=reveal;
  if(auto)play();
}
const forms=[
  ['现在时','hablo','hablas','habla','hablamos','habláis','hablan'],
  ['简单过去','hablé','hablaste','habló','hablamos','hablasteis','hablaron'],
  ['将来时','hablaré','hablarás','hablará','hablaremos','hablaréis','hablarán'],
  ['过去未完','hablaba','hablabas','hablaba','hablábamos','hablabais','hablaban']
];
const cols=[0,1,2];
function compare(){
  const chooser=j=>'<select aria-label="第 '+(j+1)+' 列时态">'+forms.map((f,i)=>'<option value="'+i+'" '+(cols[j]===i?'selected':'')+'>'+f[0]+'</option>').join('')+'</select>';
  demo.innerHTML='<small>动词变位 · 陈述式</small><h3 lang="es">hablar</h3><table><thead><tr>'+cols.map((_,j)=>'<th>'+chooser(j)+'</th>').join('')+'</tr></thead><tbody>'+[1,2,3,4,5,6].map(r=>'<tr>'+cols.map(c=>'<td><button lang="es">'+forms[c][r]+'</button></td>').join('')+'</tr>').join('')+'</tbody></table><small>yo · tú · él/ella · nosotros · vosotros · ellos</small>';
  demo.querySelectorAll('select').forEach((s,i)=>s.onchange=()=>{cols[i]=+s.value;compare();demo.querySelectorAll('select')[i].focus({preventScroll:true})});
  demo.querySelectorAll('button').forEach(b=>b.onclick=()=>speak(b.textContent));
}
const modes=document.querySelectorAll('#modes button');
function mode(i){
  stopVoice();
  modes.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  $('#instructions').textContent=['看西语，选出中文意思。答对后，顺便记住它的词性。在 App 里，选错的词稍后还会出现。','上下滑动或点小喇叭换词，听到发音先别看答案。等读完，核对你写下的西语。网页试听使用浏览器语音。','点列头换时态，横着看同一个人称，点单词听发音。这里用 hablar（说话）的四种时态示范。'][i];
  [quiz,listen,compare][i]();
}
modes.forEach((b,i)=>b.onclick=()=>mode(i));mode(0);

const scene=$('.universe'),slider=$('#split'),sky=$('#cosmos');
const positions=[[20,25],[40,15],[74,21],[84,42],[70,70],[34,73],[15,55],[30,40],[68,33]];
let dust='';
for(let i=0;i<250;i++){
  dust+='<circle cx="'+(Math.random()*100)+'%" cy="'+(Math.random()*100)+'%" r="'+(Math.random()*1.4+.3)+'" fill="currentColor" opacity="'+(.12+Math.random()*.51)+'"/>';
}
const threads=[[0,1],[1,7],[7,0],[0,6],[6,5],[5,7],[2,3],[3,8],[8,2],[4,8],[4,3]].map(([a,b])=>{
  const [x,y]=positions[a],[u,v]=positions[b];
  return '<line x1="'+x+'%" y1="'+y+'%" x2="'+u+'%" y2="'+v+'%" stroke="currentColor" stroke-width="1" opacity=".18"/>';
}).join('');
sky.innerHTML=['light','dark'].map((color,n)=>'<div class="half '+color+'"><svg aria-hidden="true"><defs><radialGradient id="glow'+n+'"><stop stop-color="#ffbf00"/><stop offset="1" stop-color="#ffbe00" stop-opacity="0"/></radialGradient></defs>'+dust+threads+'<circle cx="50%" cy="54%" r="76" fill="url(#glow'+n+')" opacity=".54"/><circle cx="50%" cy="54%" r="17" fill="#ffbf19"/></svg>'+positions.map(([x,y],i)=>'<button data-word="'+i+'" lang="es" style="left:'+x+'%;top:'+y+'%">'+prints[i].word+'</button>').join('')+'</div>').join('');
let lit=-1;
const skyButtons=sky.querySelectorAll('button');
skyButtons.forEach(b=>b.onclick=()=>{
  const i=+b.dataset.word,p=prints[i];
  $('#meaning').textContent=lit===i?p.word+'　'+p.pos+' '+p.zh+'　·　'+p.translation:'再点一次 '+p.word+' 查看释义';
  lit=i;
  skyButtons.forEach(btn=>btn.classList.toggle('lit',+btn.dataset.word===lit));
});
function cut(v){
  slider.value=clamp(v,0,100);
  scene.style.setProperty('--cut',slider.value+'%');
  skyButtons.forEach((btn,i)=>{
    const left=positions[+btn.dataset.word][0]<=+slider.value;
    const on=left===(i<prints.length);
    btn.tabIndex=on?0:-1;btn.setAttribute('aria-hidden',!on);
  });
}
slider.oninput=()=>cut(+slider.value);
function dragCut(e){const r=scene.getBoundingClientRect();cut(100*(e.clientX-r.left)/r.width)}
slider.onpointerdown=e=>{e.preventDefault();slider.setPointerCapture(e.pointerId);dragCut(e)};
slider.onpointermove=e=>{if(slider.hasPointerCapture(e.pointerId))dragCut(e)};
cut(+slider.value);
