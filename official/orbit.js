'use strict';
// The demonstrations share a small, local vocabulary and the public app's audio.
const lex=new Map(glossary.map(([word,ipa,pos,zh,i,file,credit])=>[word,{word,ipa,pos,zh,i:+i,file,credit}]));
const listVoices=document.createElement('audio');
listVoices.preload='auto';
const trackURL=p=>'voice/'+p.file+'.mp3';
const shelf=$('#shelf'),sheet=$('#entry'),collection=$('#collection');
const lower=s=>s.normalize('NFC').toLowerCase();
const tokens=/[a-záéíóúüñ]+/gi;
function linked(str){
  return str.replace(tokens,w=>lex.has(lower(w))?'<button lang="es" class="token" data-term="'+lower(w)+'">'+w+'</button>':w);
}
const credits=glossary.filter(a=>a[6]).map(([w,,,,,,name])=>{
  const file=('LL-Q1321 (spa)-'+name+'-'+(w==='hola'?'HOLA':w)+'.wav').replaceAll(' ','_');
  const [type,license]=(name==='GlyphEnjoyer'||name==='CaroEspinoza')?['CC0','publicdomain/zero/1.0']:name==='Precision27'?['CC BY 4.0','licenses/by/4.0']:['CC BY-SA 4.0','licenses/by-sa/4.0'];
  return '<div><a href="https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file)+'" target="_blank" rel="noreferrer">'+w+' · '+name+' ↗</a> <a href="https://creativecommons.org/'+license+'/">'+type+'</a></div>';
});
$('#credits').innerHTML=credits.join('')+'<a href="https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_ES/davefx/medium">合成语音 · Piper davefx ↗</a>';
let serial=0,playing=false,toastTimer;
function notify(message){
  const toast=$('#toast');
  (sheet.open?sheet:document.body).append(toast);
  toast.textContent=message; clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.textContent='',2800);
}
function stopVoice(){
  serial++;playing=false;
  listVoices.onended=null;listVoices.onerror=null;listVoices.pause();
  if(window.speechSynthesis)speechSynthesis.cancel();
  root.classList.remove('speaking');
}
function speak(text,done=()=>{}){
  stopVoice();const ticket=serial;
  const valid=()=>ticket===serial;
  let finished=false;
  const finish=()=>{
    if(!valid()||finished)return;
    finished=true;playing=false;root.classList.remove('speaking');done();
  };
  const error=()=>{if(valid()&&!finished){notify('暂时无法播放，请点喇叭重试');finish()}};
  playing=true;root.classList.add('speaking');
  const playClip=(p,next,fail)=>{
    if(!valid())return;
    listVoices.onended=next;listVoices.onerror=fail;
    listVoices.src=trackURL(p);
    listVoices.play().catch(e=>{if(valid()&&e.name!=='AbortError')fail()});
  };
  const p=lex.get(lower(text));
  if(p)return playClip(p,finish,error);
  // If a browser has no Spanish voice, play the constituent recordings.
  const sentence=()=>{
    const words=(lower(text).match(tokens)||[]).map(w=>lex.get(w)).filter(Boolean);
    let i=0; const next=()=>i<words.length?playClip(words[i++],next,error):finish();
    next();
  };
  if(!window.speechSynthesis||!speechSynthesis.getVoices().some(v=>v.lang.startsWith('es')))return sentence();
  const u=new SpeechSynthesisUtterance(text);
  u.lang='es-ES';u.rate=.88;u.onend=finish;u.onerror=sentence;
  speechSynthesis.speak(u);
}
let bookmarks=[];
try{bookmarks=JSON.parse(localStorage.getItem('hpOrbitWords')||'[]').filter(w=>lex.has(w))}catch{}
function saveList(){
  shelf.querySelector('b').hidden=!bookmarks.length;
  shelf.querySelector('b').textContent=bookmarks.length;
  try{localStorage.setItem('hpOrbitWords',JSON.stringify(bookmarks))}catch{if(bookmarks.length)notify('当前浏览器只在本页临时保留词本')}
  $('#saved').innerHTML=bookmarks.length?bookmarks.map(w=>'<div>'+linked(w)+'<small>'+lex.get(w).zh+'</small><button data-drop="'+w+'" aria-label="移出 '+w+'">移出</button></div>').join(''):'<p>还没有收藏。点开单词，再点「加入词本」。</p>';
}
saveList();
shelf.onclick=()=>collection.showModal();
for(const d of [sheet,collection]){
  d.querySelector('.close').onclick=()=>d.close();
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
  d.addEventListener('close',()=>{stopVoice();if(d.contains($('#toast')))document.body.append($('#toast'))});
}
let trail=[];
function saveLabel(){
  const saved=bookmarks.includes(trail.at(-1));
  $('#save').textContent=saved?'✓ 已加入':'＋ 加入词本';
  $('#save').classList.toggle('saved',saved);
  $('#save').ariaLabel=saved?'移出词本':'加入词本';
}
$('#save').onclick=()=>{
  const w=trail.at(-1);
  if(bookmarks.includes(w)){
    if($('#save').textContent!=='确认移出'){ $('#save').textContent='确认移出';return }
    bookmarks=bookmarks.filter(v=>v!==w);
  }else bookmarks.unshift(w);
  saveList();saveLabel();
};
function voiceButton(label='听发音'){return '<button class="round pronounce" aria-label="'+label+'">'+icon('sound')+'</button>'}
function openWord(w,back=false){
  w=lower(w);
  if(!lex.has(w))return;
  if(!sheet.open){trail=[];sheet.showModal()}
  if(!back&&w===trail.at(-1))return speak(w);
  if(!back)trail.push(w);
  $('#goBack').hidden=trail.length<2;
  const p=lex.get(w),data=w==='hola'?{example:'¡Hola, luna!',translation:'你好，月亮！'}:prints[p.i];
  let body='<div class="lemma"><strong lang="es">'+w+'</strong>'+voiceButton()+'</div>';
  if(p.ipa)body+='<small class="ipa">/'+p.ipa+'/</small>';
  body+='<section class="sense"><small>'+linked(p.pos)+'</small><h3>'+p.zh+'</h3></section>';
  if(data){
    body+='<div class="eg"><div><p lang="es">'+linked(data.example)+'</p><small>'+data.translation+'</small></div>'+voiceButton('朗读例句')+'</div>';
    if(w==='naranja')body+='<section class="sense"><small>形容词</small><h3>橙色的</h3></section>';
  }else{
    const names=['yo','tú','él/ella','nosotros','vosotros','ellos'];
    const rows=forms.flatMap(f=>f.slice(1).map((verb,i)=>({verb,i,tense:f[0]}))).filter(r=>r.verb===w);
    if(rows.length)body+=rows.map(r=>'<div class="eg"><div><small>'+r.tense+'</small><p>'+linked(names[r.i]+' '+w)+'</p></div></div>').join('');
    else{
      const n=names.findIndex(s=>s.split('/').includes(w)),i=Math.max(0,n);
      body+='<div class="eg"><div><small>陈述式 · 现在时</small><p>'+linked((n<0?'yo':w)+' '+forms[0][i])+'</p></div></div>';
    }
    body+='<button class="pill" id="matrix">对比变位 →</button>';
  }
  const art=$('#definition');art.innerHTML=body;saveLabel();
  sheet.scrollTop=0;art.querySelector('.pronounce').onclick=()=>speak(w);
  if(data)art.querySelector('.eg .pronounce').onclick=()=>speak(data.example);
  else $('#matrix').onclick=()=>{sheet.close();collection.close();mode(2);$('#practice').scrollIntoView()};
}
$('#goBack').onclick=()=>{trail.pop();openWord(trail.at(-1),true)};
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-term],[data-drop]');
  if(btn?.dataset.term){openWord(btn.dataset.term);if(btn.closest('h1'))speak('hola');$('#matches').hidden=true}
  if(btn?.dataset.drop){bookmarks=bookmarks.filter(v=>v!==btn.dataset.drop);saveList()}
  if(!e.target.closest('.search'))$('#matches').hidden=true;
});
const search=$('.search input'),matches=$('#matches');
const normalize=s=>lower(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function lookup(){
  const q=normalize(search.value.trim());
  const items=[...lex.values()].filter(p=>normalize(p.word).includes(q)||p.zh.includes(q)).sort((a,b)=>Number(b.word===lower(search.value.trim()))-Number(a.word===lower(search.value.trim()))).slice(0,7);
  matches.innerHTML=items.map(p=>'<button data-term="'+p.word+'">'+p.word+'<small>'+p.zh+'</small></button>').join('')||'<p>演示词库暂未收录，试试 luna 或 casa。</p>';
  matches.hidden=false;
}
search.oninput=search.onfocus=lookup;
search.onkeydown=e=>{
  if(e.key==='Escape')matches.hidden=true;
  if(e.key==='Enter'&&!e.isComposing){
    e.preventDefault();
    if(matches.hidden)lookup();
    const result=matches.querySelector('button');
    if(result){search.blur();matches.hidden=true;openWord(result.dataset.term)}
  }
};
const hits=new Map();
function showStudy(p){
  const stage=$('#sample'),count=hits.get(p.word)||0;
  const lights=$('.lights');
  lights.innerHTML=[0,1,2].map(i=>'<i class="'+(count>i?'on':'')+'"></i>').join('');
  stage.innerHTML='<div class="samplehead">'+linked(p.word)+voiceButton()+'</div><div class="studyline">'+linked(p.example)+'</div><div class="studyanswer" hidden><strong>'+p.pos+'　'+p.zh+'</strong><div>'+p.translation+'</div></div><div class="actions"><button class="pill reveal">查看意思</button></div>';
  stage.querySelector('.pronounce').onclick=()=>speak(p.word);
  const actions=stage.querySelector('.actions');
  stage.querySelector('.reveal').onclick=()=>{
    stage.querySelector('.studyanswer').hidden=false;
    actions.innerHTML='<button class="round again">忘了</button><button class="pill know">认识</button>';
    const move=ok=>{
      hits.set(p.word,ok?Math.min(3,count+1):0);
      if(ok&&count===2)notify('三次都记住了！');
      // A short spaced practice loop, with two intervening cards.
      const fresh=Array.from({length:n9},(_,i)=>target+i+1).find(k=>(hits.get(prints[cycle(k)].word)||0)<3);
      if(fresh===undefined){hits.clear();notify('这组词学完了！');choose(0);return}
      const set=Math.floor(selected/3)*3;
      let next=0;
      for(let j=1;j<=3;j++){
        const step=set+cycle(selected+j,3);
        if((hits.get(prints[step].word)||0)<3){next=target+step-selected;break}
        if(j===3)next=fresh;
      }
      choose(next);
    };
    actions.querySelector('.again').onclick=()=>move(false);
    actions.querySelector('.know').onclick=()=>move(true);
  };
}
sample();mode(0);

// One projected orbit, from a tilted stellar disc to a head-on listening dial.
const skyStage=$('.space'),canvas=$('#space'),ctx=canvas.getContext('2d');
const disc=$('#disc'),sun=$('#core'),audition=$('.audition'),greeting=$('.greeting');
const TAU=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>(x=clamp(x),x*x*(3-2*x));
let seed9=5018;
const rand9=()=> (seed9=seed9*16807%2147483647)/2147483647;
let W,H,scale9,min9,cx,cy,rad,angle,aspect,progress9=0,visible9=true;
let frame9=0,previous9=0,time9=0,spin=0,aim=0,index9=0,drag9=null,cue=0,shown=false;
const n9=prints.length,interval=TAU/n9;
const backdrop=document.createElement('canvas'),bg9=backdrop.getContext('2d');
const coast=$('#view'),dusk=$('#nightfall'),clockBar=$('.timeStrip'),hour=$('.timeStrip input');
function lightScene(value){
  hour.value=value;dusk.style.opacity=value/100;
  skyStage.classList.toggle('evening',value>51);
  root.classList.toggle('dusknav',value>51);
  request9();
}
hour.oninput=()=>lightScene(+hour.value);
const anchors=[[.135,.721],[.746,.38],[.698,.79]];
const labels9=['casa','sol','mar'];
const anchorsPhone=[[.18,.701],[.764,.396],[.673,.806]];
const labelsPhone=labels9;
const stars9=Array.from({length:32},()=>[rand9(),rand9(),rand9()*TAU,rand9()]);
const bars=Array.from({length:600},(_,i)=>{
  const a=TAU*i/600;
  const band=Math.pow((1+Math.cos(9*a))/2,5);
  return [.078+.05*rand9()+band*(.33+.68*rand9())+Math.pow((1+Math.sin(21*a))/2,6)*.19,Math.sin(a),Math.cos(a)];
});
function haze(c,x,y,r,stops){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  for(const [at,color] of stops)g.addColorStop(at,color);
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function drawField(){
  const night=root.classList.contains('night');
  const c=bg9;backdrop.width=canvas.width;backdrop.height=canvas.height;
  c.scale(scale9,scale9);
  c.fillStyle=night?'#0e0e10':'#fcfbf8';c.fillRect(0,0,W,H);
  seed9=539;
  c.fillStyle=night?'white':'black';
  for(let i=0;i<68;i++){
    const x=rand9()*W,y=(.33+.5*rand9())*H;
    c.globalAlpha=.09+rand9()*.28;
    c.beginPath();c.arc(x,y,.45+rand9()*.6,0,TAU);c.fill();
  }
  c.globalAlpha=1;
}
function request9(){if(!frame9&&visible9&&!document.hidden)frame9=requestAnimationFrame(paint9)}
function resize9(){
  W=skyStage.clientWidth;H=skyStage.clientHeight;min9=Math.min(W,H);
  scale9=Math.min(devicePixelRatio||1,2,Math.sqrt(3600000/W/H));
  canvas.width=Math.round(W*scale9);canvas.height=Math.round(H*scale9);
  ctx.setTransform(scale9,0,0,scale9,0,0);
  printCoast($('#daylight'),W,H,false);printCoast(dusk,W,H,true);
  const small=W<710;
  $('#constellation').innerHTML=(small?anchorsPhone:anchors).map(([x,y],i)=>{
    const w=(small?labelsPhone:labels9)[i];
    return '<button data-term="'+w+'" style="left:'+100*x+'%;top:'+100*y+'%">'+w+'</button>';
  }).join('');
  drawField();request9();
}
function geometry9(){
  const p=clamp(scrollY/H);
  progress9=reduced.matches?(p>.48?1:0):ease(p);
  const t=progress9,small=W<710;
  angle=-.13*(1-t);
  aspect=mix(small?.34:.31,1,t);
  cx=W*mix(small?.51:.682,.5,t);cy=H*mix(small?.49:.385,small?.495:.50,t);
  root.classList.toggle('seaside',p<.52);
  sun.style.left=cx+'px';disc.style.left=cx+'px';
  coast.style.transform='scale('+(1+t*t*.8)+')';
  coast.style.opacity=1-ease((t-.15)/.71);
  clockBar.style.opacity=1-ease(t*4);clockBar.inert=t>.17;
  const R=Math.min(W*.405,H*.258,295,H*.49-148);
  rad=mix(Math.min(W*(small?.418:.225),H*.345),R,t)+Math.sin(t*Math.PI)*Math.min(.065*W,70);
  const alpha=1-ease((t-.08)/.4),beta=ease((t-.47)/.45);
  greeting.style.opacity=alpha;greeting.inert=alpha<.35;
  greeting.style.translate=(small?0:-t*W*.35)+'px '+(small?-t*H*.35:0)+'px';
  const consts=$('#constellation');
  consts.style.opacity=alpha;consts.inert=alpha<.5;
  audition.style.opacity=beta;audition.inert=beta<.48;
  skyStage.style.setProperty('--center',cy+'px');
  skyStage.style.setProperty('--radius',R+'px');
  disc.style.width=2*rad+54+'px';disc.style.height=2*rad*aspect+52+'px';
  disc.style.rotate=angle+'rad';disc.style.pointerEvents=t>.49?'auto':'none';
  sun.style.width=mix(clamp(min9*.187,78,174),small?46:54,t)+'px';
  sun.style.translate='-50% calc(-50% - '+(t*R*.49)+'px)';
  sun.ariaLabel=t<.5?'播放西语，进入音频环':'播放当前单词';
  sun.classList.toggle('compact',t>.5);
}
function paint9(now){
  frame9=0;
  if(!visible9||document.hidden)return;
  const dt=Math.min(42,now-previous9);previous9=now;
  if(!reduced.matches)time9+=dt/1000;
  const t=progress9,night=t<.42?+hour.value>51:root.classList.contains('night');
  if(!drag9)spin=mix(spin,aim,reduced.matches?1:1-Math.exp(-dt/74));
  if(Math.abs(spin-aim)<.0002&&!drag9)spin=aim;
  const c=ctx;
  c.clearRect(0,0,W,H);
  c.globalAlpha=ease((t-.055)/.7);
  if(t>.055)c.drawImage(backdrop,0,0,W,H);
  c.globalAlpha=1;
  c.fillStyle=night?'#e4edff':'#202847';
  for(const [x,y,a,r] of stars9){
    c.globalAlpha=(.38+.24*Math.sin(a+time9*1.39))*t;
    const px=x*W+5*Math.sin(time9*.13+a),py=y*H+4*Math.cos(time9*.16+a);
    if(r>.89){
      c.beginPath();c.moveTo(px-3,py);c.lineTo(px-.66,py-.6);c.lineTo(px,py-4);c.lineTo(px+.66,py-.6);c.lineTo(px+3,py);
      c.lineTo(px+.66,py+.6);c.lineTo(px,py+4);c.lineTo(px-.66,py+.6);c.fill();
    }else{c.beginPath();c.arc(px,py,.6+r*.94,0,TAU);c.fill()}
  }
  c.globalAlpha=1;
  c.save();c.translate(cx,cy);
  const f=1-t;
  if(f>.001){
    c.globalAlpha=f*.83;
    haze(c,0,0,clamp(min9*.38,114,410),[[0,'#ffd160b3'],[.2,'#ffca542b'],[.55,'#ffad1e0a'],[1,'#e3951000']]);
    c.globalAlpha=1;
  }
  c.rotate(angle);
  const phase=time9*.055*f+spin*interval;
  const sn=Math.sin(phase),cs=Math.cos(phase);
  const tone=night?'#f7f7f7':'#111113',hot=night?'#ffda7a':'#dd8d00';
  for(const k of [1]){
    c.beginPath();c.ellipse(0,0,rad*k,rad*k*aspect,0,0,TAU);
    c.strokeStyle=tone;c.globalAlpha=k===1?.44:.16;c.lineWidth=.75;c.stroke();
  }
  c.lineCap='round';
  const count=Math.min(bars.length,Math.floor(rad*1.33)),amp=clamp(rad*.128,21,60);
  for(let i=0;i<count;i++){
    const j=Math.floor(i*bars.length/count),[v,si,co]=bars[j];
    const a=co*cs-si*sn,b=si*cs+co*sn;
    const front=(a+1)*.5,dx=b*rad,dy=a*aspect*rad;
    const motion=reduced.matches?0:.21*Math.sin(j*.23-time9*2.9)+.19*Math.sin(time9*1.8+si*23);
    const gain=playing&&!reduced.matches?1.22+.36*Math.cos(j*.37-time9*18):1;
    const size=(1.6+amp*v*(1+motion))*gain*mix(.56+.55*front,.66,t);
    const qx=b*t*size*.5,qy=(1-t+a*t)*size*.5;
    c.globalAlpha=mix(.17+front*.61,.6+.36*v,t);
    c.strokeStyle=a>.974?hot:tone;c.lineWidth=clamp(rad*.0042,1.05,2);
    c.beginPath();c.moveTo(dx-qx,dy-qy);c.lineTo(dx+qx,dy+qy);c.stroke();
  }
  c.globalAlpha=1;
  for(let i=0;i<n9;i++){
    const a=phase-i*interval,x=rad*Math.sin(a),y=rad*aspect*Math.cos(a);
    c.beginPath();c.arc(x,y,i===index9?4.5:2.6,0,TAU);
    c.fillStyle=i===index9?'#ffcd55':tone;c.fill();
    if(i===index9){c.strokeStyle=hot;c.lineWidth=1;c.beginPath();c.arc(x,y,7,0,TAU);c.stroke()}
  }
  c.restore();
  if(!drag9 && ((!reduced.matches && (t<1 || playing)) || spin!==aim))request9();
}
const word9=$('.word');
function face9(){
  const p=prints[index9];
  word9.innerHTML='<span class="count">'+String(index9+1).padStart(2,'0')+' / 09</span>'+
    '<div class="big">'+(cue===0||shown?linked(p.word):cue===1?icon('sound'):p.zh)+'</div>'+
    '<div class="sub">'+(shown?p.pos+'　'+p.zh:cue===1?'盲听':cue===2?'回想西语':'回想中文')+'</div>';
  $('#answer').textContent=shown?'查看词条':'查看答案';
}
function hear9(){
  shown=false;face9();
  speak(prints[index9].word,()=>{shown=true;face9();request9()});
  request9();
}
function pick9(k,play=true){
  aim=Math.round(k);index9=cycle(aim);shown=false;face9();request9();
  if(play)hear9();
}
sun.onclick=()=>{
  if(progress9<.5)$('#listen').scrollIntoView();
  hear9();
};
$('.prevVoice').onclick=()=>pick9(aim-1);
$('.nextVoice').onclick=()=>pick9(aim+1);
$('.playVoice').onclick=hear9;
$('#answer').onclick=()=>{if(shown)openWord(prints[index9].word);else{shown=true;face9()}};
document.querySelectorAll('#cue button').forEach((b,i)=>b.onclick=()=>{
  stopVoice();cue=i;shown=false;face9();request9();
  document.querySelectorAll('#cue button').forEach((btn,j)=>btn.setAttribute('aria-pressed',j===cue));
});
function pointer9(e){const r=canvas.getBoundingClientRect();return Math.atan2(e.clientX-r.left-cx,e.clientY-r.top-cy)-(-angle)}
disc.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return;
  const r=canvas.getBoundingClientRect(),distance=Math.hypot(e.clientX-r.left-cx,e.clientY-r.top-cy);
  if(distance>rad+36||distance<rad*.64)return;
  disc.setPointerCapture(e.pointerId);
  drag9={id:e.pointerId,x:e.clientX,y:e.clientY,a:pointer9(e),sum:0,initial:spin};
};
disc.onpointermove=e=>{
  if(!drag9||e.pointerId!==drag9.id)return;
  if(!drag9.moved){
    if(Math.abs(e.clientX-drag9.x)<4&&Math.abs(e.clientY-drag9.y)<4)return;
    drag9.moved=true;stopVoice();
  }
  const a=pointer9(e),diff=a-drag9.a;
  drag9.sum+=Math.atan2(Math.sin(diff),Math.cos(diff));drag9.a=a;
  spin=drag9.initial+drag9.sum/interval;
  const k=cycle(Math.round(spin));
  if(k!==index9){index9=k;shown=false;face9()}
  request9();
};
function release9(e){
  if(!drag9||drag9.id!==e.pointerId)return;
  if(!drag9.moved&&e.type!=="pointerup"){drag9=null;request9();return}
  const k=Math.abs(drag9.sum)<.05?drag9.initial-drag9.a/interval:spin;
  drag9=null;
  if(e.type==='pointerup')pick9(k);
  else pick9(spin,false);
}
disc.onpointerup=disc.onpointercancel=disc.onlostpointercapture=release9;
function layout9(){resize9();geometry9()}
window.addEventListener('resize',layout9);
window.addEventListener('orbitcolor',()=>{lightScene(root.classList.contains('night')?100:0);drawField();request9()});
window.addEventListener('scroll',()=>{if(scrollY<=H*2||progress9!==1){geometry9();request9()}},{passive:true});
reduced.addEventListener('change',()=>{geometry9();request9()});
document.addEventListener('visibilitychange',request9);
new IntersectionObserver(([entry])=>{visible9=entry.isIntersecting;request9()}).observe(skyStage);
lightScene(root.classList.contains('night')?100:0);layout9();face9();
