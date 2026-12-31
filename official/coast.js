'use strict';
// A screen-printed coast. Both inks share a seed and geometry for the time slider.
function printCoast(canvas,w,h,dark){
  const phone=w<710,H=900,W=w*H/h,k=Math.min(1.55,W/1250);
  const q=Math.min(1.65,devicePixelRatio||1,Math.sqrt(2200000/(w*h)));
  canvas.width=Math.round(w*q);canvas.height=Math.round(h*q);
  const c=canvas.getContext('2d',{alpha:false});
  c.scale(canvas.width/W,canvas.height/H);
  let seed=78343;
  const r=()=>(seed=seed*48271%2147483647)/2147483647;
  const ink=(a,b)=>dark?b:a;
  const X=phone?.51:.682, horizon=phone?590:554;
  function rect(col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function path(col,points){
    c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.fillStyle=col;c.fill();
  }
  function oval(col,x,y,a,b,angle=0){
    c.beginPath();c.ellipse(x,y,a,b,angle,0,2*Math.PI);c.fillStyle=col;c.fill()
  }
  function gradient(y,end,colors){
    const g=c.createLinearGradient(0,y,0,end);
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
  }
  function jagged(x,y,u,v,f,arr){
    if(Math.abs(u-x)+Math.abs(v-y)<5){arr.push(u,v);return}
    const a=(x+u)*.5,b=(y+v)*.5+(r()-.5)*f;
    jagged(x,y,a,b,f*.64,arr);jagged(a,b,u,v,f*.64,arr)
  }
  function ridge(col,points,bottom,f=15){
    let arr=[points[0]*W,points[1]];
    for(let i=2;i<points.length;i+=2)jagged(points[i-2]*W,points[i-1],points[i]*W,points[i+1],f,arr);
    path(col,[...arr,arr.at(-2),bottom,arr[0],bottom]);
  }
  rect(gradient(0,horizon,ink(['#8ec7ed','#b6dcf2','#f8e7d4','#ffcb9d'],['#090f28','#182953','#5b5991','#e5847e'])),0,0,W,H);
  let glow=c.createRadialGradient(X*W,horizon,5,X*W,horizon,480);
  glow.addColorStop(0,ink('#fffabe','#ffc57c99'));glow.addColorStop(1,'#ffbd7300');
  rect(glow,0,0,W,horizon);
  for(let i=0;i<360;i++){
    const x=W*r(),y=r()*horizon,sz=.2+r()**4*1.5;
    if(dark)oval('#fff9',x,y,sz,sz)
  }
  // Long streaks of high cloud.
  for(const [x,y,b] of [[.96,178,.13],[.52,215,.055],[.03,100,.07],[.25,448,.14],[.95,404,.23],[.53,488,.16],[.12,401,.1]]){
    for(let i=0;i<11;i++){
      const v=y+r()*13,s=r()*W*b,t=x*W+(r()-.5)*W*b;
      path(ink('#fffae53d','#d1beff13'),[t-s,v,t+.2*s,v-1-r()*2,t+s,v-3,t,v+1])
    }
  }
  const base=horizon;
  ridge(ink('#dfaaa2','#635684'),[0,base-50,.18,base-24,.32,base-56,.39,base-24,.48,base-9,.61,base-2,.76,base-32,.85,base-92,.91,base-62,1,base-90],base+5);
  ridge(ink('#a697aa','#434175'),[0,base-62,.13,base-17,.29,base-39,.45,base-6,.58,base,.72,base-19,.775,base-55,.82,base-50,.895,base-112,.94,base-93,1,base-145],base+5,17);
  ridge(ink('#686f94','#2e345f'),[.68,base,.785,base-33,.848,base-45,.92,base-101,1,base-104],base+6,14);
  ridge(ink('#334e76','#1d2348'),[.776,base,.86,base-35,.92,base-38,.959,base-73,1,base-95],base+8);
  rect(gradient(base,900,ink(['#6babb8','#268da8','#116084','#0d3459'],['#5e6490','#354d7a','#162e54','#0d162e'])),0,base,W,H-base);
  for(let i=0;i<2100;i++){
    const x=r()*W,y=r()**1.35,sz=(.1+r()**3)*W*.063*(.35+y),th=.35+y*r()*2;
    rect(r()>.5?ink('#c8fcff46','#a0aff82a'):ink('#073a6752','#141b4c60'),x,base+y*(H-base),sz,th);
  }
  for(let i=0;i<840;i++){
    const d=r()**2,y=base+(H-base)*d;
    const x=X*W+(r()+r()+r()-1.5)*W*(.075+.119*d);
    c.globalAlpha=(1-d)*(.2+.8*r());
    rect(ink(r()>.35?'#fff9bd':'#ffc05a','#ffaf97'),x,y,1+r()**2*W*.025,d*2+.55);
  }
  c.globalAlpha=1;
  // A lateen sail and broken reflection.
  function sail(x,y,s){
    c.save();c.translate(x*W,y);c.scale(s,s);
    for(let i=0;i<48;i++)rect('#eff6e327',(r()-.53)*43,r()*48,3+r()*13,1.55);
    path('#132d4b',[-38,-6,42,-6,30,2,-27,3]);
    rect('#10233f',1,-101,1.6,99);
    path(ink('#fff9e4','#c4d0ec'),[-1,-99,-2,-11,-35,-11,-20,-38]);
    path(ink('#fbd4ad','#9baed8'),[5,-80,32,-13,5,-11]);
    path('#f36136',[2,-100,19,-96,2,-92]);c.restore()
  }
  sail(phone?.54:.58,base+99,phone?.58:.91);sail(.788,base+37,.25);
  // A stepped fishing village and its cypresses.
  const u=phone?Math.min(.47,W/1280):Math.min(.97,W/1500);
  c.save();c.scale(u,u);c.translate(0,base/u+(phone?32:68));
  const tree=(x,y,s)=>{
    rect('#172844',x-s*.021,y-s,s*.042,s);
    oval(ink('#194a47','#14213a'),x,y-s*.59,s*.097,s*.5,.04);
    oval(ink('#102f3c','#0b172c'),x+s*.028,y-s*.47,s*.08,s*.4,.02)
  };
  const house=(x,y,w,t,n)=>{
    const a=w*.33;
    rect(ink(['#ffb363','#ec6b45','#fff4d6','#f7e7ca','#f6cdac'][n],'#323555'),x,y-t,w,t);
    rect(ink(['#bc5850','#99435c','#9e86a1','#9c667b','#b87467'][n],'#172641'),x,y-t,a,t);
    path(ink('#9f3d34','#221f41'),[x-3,y-t,x+a*.53,y-t-13,x+w*.81,y-t-13,x+w+3,y-t]);
    path(ink('#d64e28','#392641'),[x+a*.53,y-t-13,x+w*.81,y-t-13,x+w+3,y-t,x+a,y-t]);
    for(let j=0;j<t-15;j+=19){
      for(let i=a+6;i<w-5;i+=14){
        const lit=r()>.55;
        rect(dark&&lit?'#ffd67e':'#213352',x+i,y-t+j+7,5.6,9);
        if(lit)rect(ink('#f8cf8a','#fe996e'),x+i,y-t+j+8,1.2,6);
      }
    }
  };
  for(let row=0;row<4;row++){
    for(let x=-24;x<395+row*55;){
      const y=-134+x*.31+row*47+r()*30,ww=26+r()*44;
      if(r()>.58)tree(x,y,60+90*r());
      house(x,y+40,ww,76+r()*45,Math.floor(r()*5));x+=ww-3
    }
  }
  for(let i=0;i<115;i++){
    const x=r()*545,y=x*.35-14+r()*74;
    oval(ink(i%3?'#13444a':'#276852','#101c32'),x,y,14+r()*39,25+r()*29)
  }
  for(const [x,y,size] of [[50,74,258],[91,80,195],[280,134,180],[305,128,139],[425,192,127]])tree(x,y,size);
  c.restore();
  const edge=phone?.4:Math.min(.408,555*u/W);
  ridge(ink('#192d40','#0c1528'),[0,base+u*61,edge*.4,base+u*114,edge*.82,base+u*197,edge,base+u*244,edge*.79,base+u*296,edge*.9,base+u*342,edge*.73,Math.min(888,base+u*380),edge*1.25,H+10],H+20,22);
  // Foreground promontories, dry grass, pines.
  ridge(ink('#192a3d','#0a1020'),[.38,910,.6,852,.77,806,.93,729,1,674],H+20,21);
  for(let i=0;i<280;i++){
    const x=r(),v=920-225*x**3+r()*83,b=5+r()*40;
    oval(ink(i%3?'#142639':'#16373b','#0a1122'),x*W,v,b,b*.79)
  }
  for(let i=0;i<260;i++){
    const x=r()**2*edge*.84,y=base+u*(81+570*x)+r()*90,b=1+r()*6;
    oval(ink(i%4?'#174641':'#d8623e','#142238'),x*W,y,b,b)
  }
  // A handful of gulls outside the type block.
  for(const [x,y,t] of [[.463,340,1],[.505,322,.76],[.428,310,.54],[.55,369,.46]]){
    c.save();c.translate((phone?x-.27:x)*W,phone?y+33:y);c.scale(t*(phone?.61:1),t);
    c.fillStyle=ink('#1c2d46','#b5bfd6');c.beginPath();c.moveTo(-16,-6);c.quadraticCurveTo(-4,-6,0,0);c.quadraticCurveTo(3,-8,14,-9);c.quadraticCurveTo(6,-6,0,4);c.quadraticCurveTo(-7,-4,-16,-6);c.fill();c.restore()
  }
}
