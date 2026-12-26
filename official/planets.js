// Light is part of the sky, below the passing stars. No per-control bitmaps.
function glow(g,x,y,r,color){
 const fill=g.createRadialGradient(x,y,0,x,y,r);
 fill.addColorStop(0,color);fill.addColorStop(1,'#ffbc0000');
 g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
}
function makeLight(index){
 let seed=index*503+179;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const paths=[new Path2D(),new Path2D(),new Path2D()];
 for(let i=0;i<420;i++){
  const r=rand()**1.24,a=i*Math.PI+r*2.5-2.25+(rand()+rand()-1)*1.78;
  const x=r*Math.cos(a)*170,y=r*Math.sin(a)*96,d=.6+rand()**3*2;
  const p=paths[Math.min(2,Math.floor(r*3))];
  p.moveTo(x+d,y);p.arc(x,y,d,0,2*Math.PI)
 }
 return function(g,x,y,size,angle){
  if(size<1)return;
  g.save();g.translate(x,y);g.rotate([-.52,.28,.68,-.31,-.82][index]+angle);
  g.scale(size/380,size/380);g.globalAlpha=1;
  g.save();g.scale(1,.49);glow(g,0,0,171,'#ffbf005c');g.restore();
  glow(g,0,0,90,'#ffc31892');
  for(let i=0;i<3;i++){g.fillStyle=['#ffbc00b8','#f6ac0072','#ec9e003b'][i];g.fill(paths[i])}
  g.fillStyle='#ffbf0a';g.beginPath();g.arc(0,0,[21,18,17,20,16][index],0,Math.PI*2);g.fill();
  g.restore()
 }
}
function paintSun(g,x,y,r,t,folding){
 g.save();g.globalAlpha=1;
 glow(g,x,y,r*3.6,'#ffce293e');glow(g,x,y,r*1.68,'#ffbf0080');
 const body=g.createRadialGradient(x-r*.22,y-r*.38,0,x,y,r);
 body.addColorStop(0,'#ffe056');body.addColorStop(1,'#ffb909');
 g.fillStyle=body;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
 if(!folding){
  for(const scale of [1.11,1.3+.055*Math.sin(t*1.75)]){
   g.lineWidth=1;g.strokeStyle=scale<1.2?'#ffbf0078':'#ffbf003e';
   g.beginPath();g.arc(x,y,r*scale,0,Math.PI*2);g.stroke()
  }
 }
 g.restore()
}
