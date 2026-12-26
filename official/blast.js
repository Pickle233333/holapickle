function wave16(g,x,y,radius,age,dark){
 const t=age/1100;if(t<0||t>=1)return;
 const fade=(1-t)**1.7,spread=radius*2.05*(1-(1-t)**3);
 const gold=dark?'#ffdf72':'#e5a000',hot=dark?'#fffbe0':'#ffb300';
 g.save();g.translate(x,y);
 const w=Math.max(24,spread*1.32),h=19*fade+1;
 g.scale(w,h);
 const flash=g.createRadialGradient(0,0,0,0,0,1);
 flash.addColorStop(0,'#fffde4');flash.addColorStop(.29,'#ffda57');flash.addColorStop(1,'#ffab0000');
 g.globalAlpha=fade;g.fillStyle=flash;g.fillRect(-1,-1,2,2);
 g.scale(1/w,1/h);
 for(let j=0;j<3;j++){
  const size=spread*(1-j*.115);
  for(let front=0;front<2;front++){
   g.beginPath();
   for(let i=0;i<=72;i++){
    const a=Math.PI*(front?i/72:1+i/72),z=Math.sin(a),depth=1/(1-.31*z);
    const u=Math.cos(a)*size*depth,v=z*size*(.125+.024*j)*depth;
    if(i)g.lineTo(u,v);else g.moveTo(u,v)
   }
   g.lineWidth=(front?2.9:1.4)/(j+1);
   g.strokeStyle=j===0?hot:gold;g.globalAlpha=fade*(front?1:.48)/(1+.35*j);g.stroke()
  }
 }
 g.strokeStyle=gold;g.lineWidth=1.15;g.beginPath();
 for(let i=0;i<84;i++){
  const a=i*2.3999632,z=Math.sin(a),r=spread*(.43+.52*((i*.618)%1))/(1-z*.3);
  const u=Math.cos(a)*r,v=(z*.16+.12*Math.sin(i*16.4))*r;
  g.moveTo(u*.91,v*.91);g.lineTo(u,v)
 }
 g.globalAlpha=fade*.85;g.stroke();g.restore()
}
function radiate16(g,x,y,size,ms,dark){
 g.save();g.translate(x,y);
 for(let i=0;i<3;i++){
  const t=((ms+600*i)%1800)/1800,r=13+size*.77*t;
  const light=g.createRadialGradient(0,0,r*.46,0,0,r);
  light.addColorStop(0,'#ffc02300');light.addColorStop(.8,dark?'#ffdc54':'#ffbd08');light.addColorStop(1,'#ffbf0000');
  g.fillStyle=light;g.globalAlpha=(1-t)**1.8*(dark?.42:.36);
  g.fillRect(-r,-r,r*2,r*2);
  g.strokeStyle=dark?'#ffe178':'#ffb60a';g.lineWidth=1.35;g.beginPath();g.arc(0,0,r*.86,0,Math.PI*2);g.stroke()
 }
 g.restore()
}
