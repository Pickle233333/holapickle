// Small travel prints. Each scene occupies the lower part of a 300 × 400 card.
const prints = (() => {
  let seed = 42;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const repeat = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
  const dot = (x,y,r,c) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const path = (c,d) => '<path fill="'+c+'" d="'+d+'"/>';
  const group = (x,y,s,v,a=0) => '<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')">'+v+'</g>';
  const cream='#fff7da', ink='#142638';
  const birds=(x,y,s)=>group(x,y,s,repeat(4,i=>group(i*22,[2,-10,8,-19][i],1-i*.12,path(ink,'M0 0Q6 -2 11 4Q15 -3 24 -3Q16 0 11 8Q7 2 0 0'))));
  const cloud=(x,y,s)=>group(x,y,s,path(cream,'M0 0Q9 -8 24 -7Q45 -39 70 -12Q87 -15 97 -6L135 0Z'));
  const wave=(y,c,h)=>path(c,'M-10 '+y+' q32 -'+h+' 66 0t66 0t66 0t66 0t66 0v140h-330Z');
  const ripple=(y,n)=>repeat(n,()=>group(Math.round(rand()*305),y+Math.round(rand()*50),(.25+rand()*.8).toFixed(2),path('#fff9dcad','M0 0l32 -2 -17 3Z')));
  const stem=(x,y,s,a)=>group(x,y,s,path('#154b39','M0 6Q-60 -9 -86 -74Q-6 -68 0 6')+path('#8da844','M0 6L-86 -74Q-6 -68 0 6'),a);
  const orange=(x,y,s)=>group(x,y,s,dot(0,0,76,'#fb620e')+path('#e33613','M-70 30Q14 88 66 -38A76 76 0 0 1 -70 30')+path('#ff9a26','M-65 -9Q-61 -61 -3 -67Q-40 -49 -65 -9')+stem(0,-71,.8,42)+stem(0,-71,.75,-65)+dot(-7,-46,4,'#b32a0c'));
  const house=(x,y,s,c)=>group(x,y,s,path(c,'M0 0h83v105H0Z')+path('#bc5e39','M83 0L123 15V105H83Z')+path('#ae3727','M-5 0L20 -20L92 -20L128 16L83 1Z')+repeat(3,i=>path(ink,'M'+(11+i*24)+' 17h11v19h-11Z'))+path('#224c72','M29 105V69a12 12 0 0 1 24 0v36Z'));
  const tree=(x,y,s)=>group(x,y,s,path('#193e34','M0 0Q-29 -15 0 -131Q32 -13 0 0')+path('#458042','M0 -131Q-28 -24 0 -4')+path('#342928','M-3 -12h6v28h-6Z'));
  const flower=(x,y,s,a,c)=>group(x,y,s,path('#26432c','M-2 0Q-10 70 22 240H28Q-5 64 2 0')+repeat(9,i=>group(0,0,1,'<ellipse cy="-26" rx="14" ry="31" fill="'+c+'"/>',i*40))+dot(0,0,18,'#402235')+dot(3,-5,11,'#ffbc31'),a);
  const star=(x,y,s)=>group(x,y,s,path(cream,'M0 -12Q1 0 8 0Q1 1 0 12Q-1 1 -8 0Q-1 0 0 -12'));
  const scenes=[
    ['mar','海','m.','El mar está en calma.','海面风平浪静。','#ff9880','#ffd48b',ink,
      dot(154,207,65,'#fff2af')+cloud(-38,176,.84)+cloud(236,199,1)+birds(183,141,.8)+
      path('#b84041','M-2 204L29 214L59 244L100 252L-2 272Z')+path('#743152','M-5 216L54 249L76 259H-5Z')+
      wave(255,'#46859f',4)+ripple(252,55)+wave(292,'#166b97',14)+
      path('#14285a','M146 292H236L219 305H159Z M186 285V195H189V286Z')+
      path('#fffbe6','M183 197L183 285H145Q169 252 183 197')+path('#fff2cf','M193 219L230 282H193Z')+
      wave(314,'#064bb0',20)+ripple(310,24)+wave(356,'#123381',29)+wave(384,'#0c2259',18)],
    ['limón','柠檬','m.','Me gusta el té con limón.','我喜欢柠檬茶。','#ffe66a','#ffbb1c',ink,
      stem(179,262,1.4,24)+stem(182,277,1.5,93)+stem(123,278,1.4,-78)+
      group(134,283,1.05,path('#fff599','M-110 3Q-103 -9 -97 -11C-64 -94 45 -106 97 -14Q132 -4 98 13C42 100 -64 90 -98 14Z')+
      path('#f8a600','M-93 21Q5 79 97 -10Q130 -5 98 13C42 100 -64 90 -93 21')+dot(-61,-19,5,'#fffad1')+dot(-45,-36,4,cream),-28)+stem(286,404,1.55,-32)],
    ['luna','月亮','f.','Hoy hay luna llena.','今天是满月。','#121345','#8b79e3',cream,
      repeat(53,()=>dot(Math.round(rand()*300),110+Math.round(rand()*160),1,cream))+
      star(67,182,1.1)+star(245,139,.85)+star(217,248,.7)+dot(150,208,55,'#fff6cd')+
      path('#6049bf','M-5 209L107 278L253 218L310 234V410H-5')+
      path('#362494','M-5 234L84 266L168 300L256 250L310 244V410H-5')+
      path('#191959','M-4 248L111 311L310 277V404H-4')+path('#a89fff','M145 310Q292 315 149 329T200 352L242 416H58Q35 381 165 372Q-14 332 161 327T145 310')+path('#090e34','M0 287L129 403H0ZM300 316L171 400H300Z')],
    ['casa','房子','f.','Mi casa está cerca.','我家就在附近。','#66c8ed','#b7eaff',ink,
      dot(217,156,32,cream)+cloud(-14,182,1.1)+house(84,179,.9,cream)+tree(195,255,.92)+house(-31,227,1.24,'#ffcb89')+house(161,251,1.45,cream)+tree(119,337,.9)+house(62,326,1.44,'#fff9eb')+tree(23,421,1)],
    ['flor','花','f.','Esta flor huele bien.','这朵花真香。','#ffb2cf','#ff7c99','#4f1830',
      flower(153,169,.73,-5,'#ff503c')+flower(265,236,1.07,16,cream)+flower(48,255,1.3,-21,'#ee2538')+stem(144,417,1.18,9)+flower(158,301,1.08,6,'#fffbe7')+flower(295,388,1.18,29,'#fb3937')],
    ['sol','太阳','m.','Ya sale el sol.','太阳出来了。','#ff794c','#ffbc56','#421833',
      repeat(24,i=>group(149,254,1,path('#ffe08a','M-3 -94L0 -133L4 -94Z'),i*15))+dot(149,254,84,'#ffec91')+wave(321,'#ea4732',27)+wave(360,'#bc3135',30)+wave(391,'#722646',16)],
    ['bosque','森林','m.','Caminamos por el bosque.','我们在林间漫步。','#cfe99d','#fbefb5','#21372f',
      dot(194,185,41,'#ff914b')+birds(58,157,.66)+path('#839e46','M0 184Q110 270 310 254V405H0Z')+path('#4d803e','M-10 310Q90 230 310 218V409H-10Z')+
      repeat(12,i=>tree(i*27,282+Math.round(rand()*35),(.43+rand()*.5).toFixed(2)))+path('#a3bd48','M-5 274Q140 307 310 398V410H-5Z')+tree(80,349,1.27)+tree(39,354,.99)+tree(227,388,1.25)+tree(271,400,1.64)],
    ['montaña','山','f.','Hay nieve en la montaña.','山上有雪。','#bda9ff','#fcbea2','#271a50',
      dot(69,187,35,'#fff0cf')+birds(206,135,.55)+path('#836bcc','M-10 264L81 194L122 241L178 145L310 299V410H-10')+
      path('#5349a2','M178 145L310 299V410H75L158 237L142 225Z')+
      path('#fff2ef','M113 257L178 145L245 223L206 200L220 234L180 205L164 232L154 213Z')+
      path('#323178','M0 229L184 342L300 242V405H0')+path('#221d4b','M0 266L300 403H0Z')+path('#121439','M300 312L300 403H41Z')],
    ['naranja','橙子','f.','Quiero una naranja.','我想要一个橙子。','#ffd590','#ff986c','#572618',
      orange(217,224,.88)+orange(78,277,1.13)+orange(208,377,1.07)+stem(56,416,1.29,-61)]
  ];
  return scenes.map(([word,zh,pos,example,translation,top,base,fg,scene],i)=>{
    const art='<svg viewBox="0 0 300 400" aria-hidden="true"><defs><linearGradient id="bg'+i+'" x2="0%" y2="100%"><stop stop-color="'+top+'"/><stop offset="1" stop-color="'+base+'"/></linearGradient></defs><rect width="300" height="400" fill="url(#bg'+i+')"/>'+scene+'</svg>';
    return {word,zh,pos,example,translation,fg,art};
  });
})();
