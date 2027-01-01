// An indexed, flat-shaded geodesic mesh. Rasterize once, then only move the layers.
const cover=(()=>{
 const title=document.querySelector('#mast'), stage=document.querySelector('#solar'), ctx=stage.getContext('2d')
 const seeds=[], pi=Math.PI, tau=2*pi
 let state=128,x=0,y=0,dx=0,dy=0,w=0,h=0,ratio=1,last=0
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 function sphere(n,hot){
  const sheet=document.createElement('canvas'), c=sheet.getContext('2d'), r=hot?320:96
  sheet.width=sheet.height=2*r+4
  c.translate(r+2,r+2)
  const mesh=[],vs=[],phi=(1+Math.sqrt(5))/2
  for(let a of [-1,1])for(let b of [-phi,phi])vs.push([0,a,b],[a,b,0],[b,0,a])
  function norm(a){let d=Math.hypot(...a);return a.map(t=>t/d)}
  function mid(a,b){return norm(a.map((v,i)=>v+b[i]))}
  function rot([x,y,z]){
   let j=x*.8+y*.6,k=y*.8-x*.6
   return [j,k*.96-z*.28,k*.28+z*.96]
  }
  function split(a,b,d,l){
   if(l){const q=mid(a,b),v=mid(b,d),t=mid(d,a)
    split(a,q,t,l-1);split(q,b,v,l-1);split(t,v,d,l-1);split(q,v,t,l-1);return}
   let [u,f,g]=norm(a.map((m,i)=>m+b[i]+d[i]))
   const light=-.46*u-.67*f+.58*g+(rand()-.5)*.35
   let col=hot?[Math.min(255,243+light*38),Math.min(250,170+light*75),Math.max(19,26+light**4*55+light*23)]:[89,95,110].map(m=>Math.max(20,m+light*131))
   mesh.push({abc:[a,b,d],g,col:'rgb('+col.map(k=>Math.round(k)).join(',')+')'})
  }
  const neighbor=(a,b)=>Math.abs(Math.hypot(...a.map((m,i)=>m-b[i]))-2)<.01
  for(let i=0;i<12;i++)for(let j=0;j<i;j++)for(let k=0;k<j;k++){
   let a=vs[i],b=vs[j],d=vs[k]
   if(neighbor(a,b)&&neighbor(a,d)&&neighbor(b,d))split(rot(norm(a)),rot(norm(b)),rot(norm(d)),n)
  }
  for(let f of mesh.sort((a,b)=>a.g-b.g)){
   c.beginPath();for(let [x,y] of f.abc)c.lineTo(x*r,y*r)
   c.closePath();c.fillStyle=c.strokeStyle=f.col;c.lineWidth=1.2;c.stroke();c.fill()
  }
  return sheet
 }
 const gold=sphere(2,true),silver=sphere(1,false)
 for(let i=0;i<670;i++)seeds.push([rand(),rand(),rand(),rand()])
 window.addEventListener('pointermove',e=>{dx=e.clientX/innerWidth-.5;dy=e.clientY/innerHeight-.5},{passive:true})
 function render(p,t,W,H,still,light){
  if(p>=.94){stage.hidden=true;return}
  stage.hidden=false
  if(w!==W||h!==H){
   w=W;h=H;ratio=Math.min(devicePixelRatio||1,2,2080/Math.max(w,h))
   stage.width=w*ratio;stage.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0)
  }
  if(still){x=y=0;t=0}else{x+=(dx-x)*.115;y+=(dy-y)*.115}
  const mobile=w<=h,r=Math.min(h*.116,w*.168),q=Math.min(1,p/.94),z=q*q*(3-2*q)
  const cx=w*.5+Math.min(w*.205,h*.30)*(1-z)-w*.328*z+x*22,cy=h*((mobile?.495:.533)-.35*z)+y*20+Math.sin(t*1.15)*3
  const sr=r*(1-.935*z)
  title.style.transform='translate3d('+(-x*10)+'px,'+(-y*10-z*h*.18)+'px,0) scale('+(1-z*.17)+')'
  ctx.clearRect(0,0,w,h);stage.style.opacity=Math.min(1,(.94-p)*7)
  ctx.save();ctx.translate(cx,cy)
  const color=light?'#34323a':'#fcfbef'
  ctx.save();ctx.fillStyle=color
  for(const [a,b,k] of [[.12,.33,4],[.84,.15,3],[.35,.596,3],[.92,.6,5],[.046,.65,3],[.288,.15,2]]){
   ctx.save();ctx.translate(a*w-cx,b*h-cy)
   let m=k*(.94+.19*Math.sin(t*1.43+a*115))
   ctx.scale(m,m);ctx.globalAlpha=.88*(1-z)
   ctx.beginPath();ctx.moveTo(0,-1.5)
   for(let i=0;i<4;i++){ctx.quadraticCurveTo(.06,-.08,1,0);ctx.rotate(Math.PI/2);ctx.lineTo(0,-1)}
   ctx.fill();ctx.restore()
  }
  ctx.restore()
  const fill=ctx.createRadialGradient(0,0,0,0,0,sr*2.8)
  fill.addColorStop(0,'#ffbb008c');fill.addColorStop(.3,'#ffb20054');fill.addColorStop(.56,'#ff900016');fill.addColorStop(1,'#ffb20000')
  ctx.fillStyle=fill;ctx.fillRect(-3*sr,-3*sr,6*sr,6*sr)
  const span=Math.min(w*.61,h*.99)*(1-z*.94),slope=mobile?-.28:-.153
  function layer(front){
   ctx.save();ctx.rotate(slope)
   ctx.strokeStyle=color
   for(let i=0;i<3;i++){
    ctx.beginPath();ctx.globalAlpha=[.23,.12,.11][i]*(1-z);ctx.lineWidth=.72
    ctx.ellipse(0,0,span*[.74,.85,1][i],sr*[.57,.76,1.06][i],0,front?0:pi,front?pi:tau)
    ctx.stroke()
   }
   ctx.fillStyle=color
   for(let [a,b,c,d] of seeds){
    let phase=a*tau+t*.033*(1+d)
    let sy=Math.sin(phase)
    if((sy>0)!==front)continue
    let px=span*(.65+.38*b)*Math.cos(phase),py=sr*(.5+b*.55)*sy+(c-.5)*sr*.37
    ctx.globalAlpha=(.16+.73*d)*(1-z)*(front?.93:.63)
    const s=.45+1.8*d**4
    ctx.fillRect(px,py,s,s)
   }
   ctx.restore()
  }
  layer(false)
  ctx.save();ctx.rotate(.075*Math.sin(t*.35)+.09*x+z*1.4)
  ctx.drawImage(gold,-sr,-sr,2*sr,2*sr);ctx.restore()
  layer(true)
  for(let [a,b,k] of [[-.65,.34,.124],[.61,-.24,.17],[-.5,-.63,.06],[.44,.84,.043]]){
   let size=k*sr,px=span*a+x*34,py=sr*b+Math.sin(t*.6+a*9)*5+span*a*slope
   ctx.drawImage(silver,px-size,py-size,2*size,2*size)
  }
  ctx.restore()
 }
 return render
})()
