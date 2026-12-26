// Soft stellar clouds with an amber core and faint spiral arms.
function engrave(canvas,kind){
 const g=canvas.getContext('2d'),size=canvas.width=canvas.height=380;
 let seed=kind*503+179;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 g.translate(size/2,size/2);g.rotate([-.52,.28,.68,-.31,-.82][kind]);
 function haze(x,y,w,h,color){
  g.save();g.translate(x,y);g.scale(w,h);
  const glow=g.createRadialGradient(0,0,0,0,0,1);
  glow.addColorStop(0,color);glow.addColorStop(1,'#ffca1900');g.fillStyle=glow;
  g.fillRect(-1,-1,2,2);g.restore()
 }
 haze(0,0,160,106,'#ffca2c47');
 haze(0,0,89,79,'#ffbb1778');
 for(let i=0;i<750;i++){
  const r=Math.pow(rnd(),1.36),a=i*Math.PI+r*2.5-2.25+(rnd()+rnd()-1)*1.78;
  const x=r*Math.cos(a)*175,y=r*Math.sin(a)*97;
  if(i%10===0)haze(x,y,25+rnd()*42,14+rnd()*13,'#ffc11814');
  g.fillStyle=i%5?'#f8b400':'#85806b';g.globalAlpha=(.1+rnd()*.66)*(1-r*.62);
  const d=1+rnd()**3*3.25;g.beginPath();g.arc(x,y,d*.55,0,Math.PI*2);g.fill();g.globalAlpha=1
 }
 const r=[21,18,17,20,16][kind];
 g.fillStyle='#ffbc04';g.shadowColor='#ffbf00';g.shadowBlur=20;
 g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill()
 g.shadowBlur=0;g.globalCompositeOperation='destination-in';
 const fade=g.createRadialGradient(0,0,103,0,0,187);
 fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0');
 g.fillStyle=fade;g.fillRect(-size,-size,size*2,size*2)
}
