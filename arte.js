// ARTE: cada personaje es una marioneta de piezas entintadas. Todo mira a la derecha; la luz viene del centro del escenario.
const SS=2.1, INK='#08060b';
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77);
let _scr,_noise;
function noise(){ if(_noise)return _noise; const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  for(let i=0;i<2600;i++){g.fillStyle=rnd()<.6?`rgba(0,0,0,${rnd()*.5})`:`rgba(255,235,200,${rnd()*.28})`;const l=rnd()*7;g.save();g.translate(rnd()*256,rnd()*256);g.rotate(-1+rnd()*.5);g.fillRect(0,0,l,rnd()*1.7);g.restore();}
  return _noise=c;}
function piece(fn,grain=.34){
  const N=640; if(!_scr){_scr=document.createElement('canvas');_scr.width=_scr.height=N*SS;}
  const g=_scr.getContext('2d',{willReadFrequently:true}); g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.shadowBlur=0;g.clearRect(0,0,N*SS,N*SS);
  g.setTransform(SS,0,0,SS,N*SS/2,N*SS*.6);g.lineJoin='round';g.lineCap='round';fn(g);
  g.setTransform(1,0,0,1,0,0);g.shadowBlur=0;g.globalCompositeOperation='source-atop';g.globalAlpha=grain;g.fillStyle=g.createPattern(noise(),'repeat');g.fillRect(0,0,N*SS,N*SS);
  const W=N*SS|0,d=new Uint32Array(g.getImageData(0,0,W,W).data.buffer);let x0=W,y0=W,x1=0,y1=0;
  for(let y=0;y<W;y+=2)for(let x=0;x<W;x+=2)if(d[y*W+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  if(x1<x0)return null; x0=Math.max(0,x0-3);y0=Math.max(0,y0-3);x1=Math.min(W,x1+4);y1=Math.min(W,y1+4);
  const c=document.createElement('canvas');c.width=x1-x0;c.height=y1-y0;c.getContext('2d').drawImage(_scr,x0,y0,c.width,c.height,0,0,c.width,c.height);
  return{c,x:x0/SS-N/2,y:y0/SS-N*.6,w:c.width/SS,h:c.height/SS};}
// Tinta: color, volumen, sombra violeta con trama, plano de luz cálida, contraluz frío y contorno más grueso en la sombra.
// `met` añade los reflejos del metal.
function ink(g,d,col,o={}){
  const p=typeof d==='string'?new Path2D(d):d,{s=8,r=2.4,lw=4.2,h=1,rim='#ffdfae',ra=.62,dark=.66,flat,met}=o;
  if(!flat&&lw>3){g.save();g.translate(-1.3,1.1);g.strokeStyle=INK;g.lineWidth=lw+1;g.stroke(p);g.restore();}
  g.fillStyle=col;g.fill(p);
  if(!flat){g.save();g.clip(p);
    const off=(x,y)=>{const q=new Path2D();q.rect(-700,-700,1400,1400);q.addPath(p,new DOMMatrix([1,0,0,1,x,y]));return q;};
    let q=g.createLinearGradient(30,-120,-25,130);q.addColorStop(0,'rgba(255,238,205,.20)');q.addColorStop(.42,'rgba(255,238,205,0)');q.addColorStop(1,'rgba(24,6,52,.42)');g.fillStyle=q;g.fillRect(-700,-700,1400,1400);
    if(met){q=g.createLinearGradient(-48,-14,50,14);q.addColorStop(0,'rgba(10,8,24,.3)');q.addColorStop(.4,'rgba(10,8,24,.12)');q.addColorStop(.6,'rgba(255,255,255,.04)');q.addColorStop(.7,'rgba(240,246,255,.5)');q.addColorStop(.76,'rgba(240,246,255,.08)');q.addColorStop(.9,'rgba(10,8,24,.16)');q.addColorStop(1,'rgba(240,246,255,.3)');g.fillStyle=q;g.fillRect(-700,-700,1400,1400);}
    const m=off(s*2.1,-s*.9);g.fillStyle='rgba(30,10,58,.40)';g.fill(m,'evenodd');
    if(h&&s>4){g.save();g.clip(off(s*1.7,-s*.75),'evenodd');g.strokeStyle='rgba(8,5,12,.55)';g.lineWidth=1.3;g.beginPath();for(let i=-420;i<420;i+=5){g.moveTo(i,-420);g.lineTo(i+300,420);}g.stroke();g.restore();}
    g.fillStyle=`rgba(12,5,22,${dark})`;g.fill(off(s*.95,-s*.42),'evenodd');
    g.globalCompositeOperation='screen';g.globalAlpha=.17;g.fillStyle=rim;g.fill(off(-s*.95,s*.5),'evenodd');
    g.globalAlpha=ra;g.fill(off(-r,r*.9),'evenodd');
    if(s>3){g.globalAlpha=.5;g.fillStyle='#5f86c8';g.fill(off(lw*.5+1.7,-.6),'evenodd');}g.restore();}
  g.strokeStyle=INK;g.lineWidth=lw;g.stroke(p);}
const ln=(g,d,w=2.4,c=INK)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(d));};
const blk=(g,d,c=INK)=>{g.fillStyle=c;g.fill(new Path2D(d));};
const glow=(g,c,b,f)=>{g.save();g.shadowColor=c;g.shadowBlur=b*SS;f();f();g.restore();};
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
const eyes=(g,c,x=16,y=-34,d=12,r=2.6)=>glow(g,c,9,()=>{dot(g,x,y,r,c);if(d)dot(g,x+d,y+1,r*.85,c);});
const rivets=(g,a,c='#c9b27a')=>a.forEach(([x,y])=>{dot(g,x,y,2.6,INK);dot(g,x+.5,y-.5,1.5,c);});

const TORSO={
 hueso(g,p){ink(g,'M-8 6 L-6 -100 L8 -100 L10 6Z',p.b,{s:4});for(let i=0;i<5;i++){const y=-92+i*13,w=34-i*3;ink(g,`M-4 ${y} C-${w} ${y-6} -${w+4} ${y+8} -${w-8} ${y+14} C-${w-4} ${y+6} -14 ${y+4} -2 ${y+8}Z`,p.b,{s:3,lw:3,h:0});ink(g,`M4 ${y} C${w} ${y-6} ${w+4} ${y+6} ${w-10} ${y+16} C${w-4} ${y+6} 14 ${y+4} 4 ${y+8}Z`,p.b,{s:3,lw:3,h:0});}
  ink(g,'M-24 -8 C-10 -14 14 -14 26 -8 L18 10 L0 4 L-16 10Z',p.b,{s:4});ink(g,'M-34 -96 L-20 -106 L28 -20 L20 -6Z',p.l,{s:3,lw:3});},
};
const LOWER={
};
const LEG={thigh(g,p){ink(g,'M-15 -8 C-21 18 -15 46 -12 68 L12 68 C16 46 21 16 16 -8Z',p.t||p.l,{s:7});},
 shin(g,p){ink(g,'M-12 -5 C-17 20 -13 42 -12 54 L-15 71 L28 71 C29 60 14 56 12 48 C15 30 15 10 13 -5Z',p.bt||p.l,{s:6});if(p.gm){ink(g,'M-10 -12 C6 -16 16 -8 16 2 L12 40 L-2 44 L-10 4Z',p.gm,{s:4,lw:3.4});ln(g,'M4 -8 L6 38',2);}else ln(g,'M-12 14 L13 10 M-12 28 L12 24 M-12 42 L11 38',2.4);},
 hueso(g,p){ink(g,'M-7 -6 C-3 4 -4 50 -8 66 L8 68 C4 50 4 6 8 -6Z',p.b,{s:3});},huesoPie(g,p){ink(g,'M-6 -4 C-3 10 -4 46 -6 60 L-8 71 L22 71 C20 62 8 60 5 52 C4 34 4 10 7 -4Z',p.b,{s:3});}};
const ARM={
 placa:{u(g,p){ink(g,'M-13 -8 C-18 14 -13 38 -11 54 L11 54 C14 36 18 14 14 -8Z',p.m,{s:6});ln(g,'M-13 28 L13 28',2.2);},f(g,p){ink(g,'M-9 38 C-14 48 -10 61 0 61 C12 61 14 48 10 38Z',p.l,{s:4});ink(g,'M-13 -8 C-16 12 -13 30 -13 42 L13 42 C14 28 16 12 14 -8Z',p.m,{s:6});ln(g,'M-14 6 L14 6 M-13 32 L13 32',2.2,p.g);}},
 cuero:{u(g,p){ink(g,'M-12 -8 C-16 14 -11 38 -9 54 L9 54 C12 36 16 14 13 -8Z',p.c,{s:6});},f(g,p){ink(g,'M-8 38 C-12 48 -9 59 0 59 C10 59 12 48 9 38Z',p.hd||p.l,{s:4});ink(g,'M-10 -6 C-13 12 -10 28 -11 42 L11 42 C12 28 13 12 11 -6Z',p.l,{s:5});ln(g,'M-11 8 L11 4 M-10 20 L11 16 M-10 32 L11 28',2.2,p.g);}},
 piel:{u(g,p){ink(g,'M-15 -10 C-24 12 -16 38 -12 54 L12 54 C17 38 22 10 16 -10Z',p.s,{s:8});ln(g,'M-6 14 C2 24 8 24 14 18',2.4);},f(g,p){ink(g,'M-10 38 C-15 48 -11 62 0 62 C13 62 15 48 11 38Z',p.s,{s:4});ink(g,'M-13 -8 C-18 10 -11 28 -11 42 L12 42 C13 28 18 10 13 -8Z',p.s,{s:6});ink(g,'M-14 12 L15 8 L13 38 L-12 40Z',p.l,{s:4,lw:3.4});ln(g,'M-13 20 L14 17 M-12 30 L13 27',2.2,p.g);}},
 manga:{u(g,p){ink(g,'M-13 -8 C-18 14 -16 38 -16 54 L14 54 C16 36 17 14 14 -8Z',p.c,{s:7});},f(g,p){ink(g,'M-7 34 C-10 46 -8 58 0 58 C9 58 11 48 8 34Z',p.hd||p.s,{s:4});ink(g,'M-13 -8 C-20 12 -28 34 -32 52 L-10 46 L14 42 C14 26 16 12 13 -8Z',p.c,{s:7});ln(g,'M-30 48 L-10 42 L13 38',3.4,p.g);}},
 podrido:{u(g,p){ink(g,'M-10 -8 C-15 14 -9 38 -8 54 L8 54 C9 36 14 14 11 -8Z',p.s,{s:6});},f(g,p){ink(g,'M-8 -6 C-12 12 -6 28 -7 40 L-12 58 L-6 54 L-2 66 L2 55 L9 62 L8 40 C8 28 12 10 9 -6Z',p.s,{s:5});}},
 hueso:{u(g,p){ink(g,'M-7 -6 C-3 4 -3 40 -7 52 L7 54 C3 40 4 6 8 -6Z',p.b,{s:3});},f(g,p){ink(g,'M-6 -4 C-3 6 -3 30 -6 40 L-9 56 L-2 52 L2 58 L9 52 L6 40 C4 30 4 6 7 -4Z',p.b,{s:3});}}
};
const cara=(g,p,o={})=>{ink(g,'M-16 8 L-19 -20 C-23 -46 -9 -62 9 -61 C23 -60 31 -52 32 -42 L33 -34 L42 -19 C42 -15 38 -13 33 -14 L34 -9 L31 -6 L32 -1 C31 7 22 11 13 8 L4 2Z',p.s,{s:8});
  blk(g,'M-14 -28 C-10 -20 0 -8 8 -4 C0 4 -10 4 -16 6Z','rgba(30,8,40,.28)');blk(g,'M9 -38 C14 -41 19 -39 20 -34 C17 -29 11 -29 9 -33Z M25 -38 C29 -40 33 -38 33 -33 C31 -30 27 -30 25 -33Z');ln(g,'M7 -42 L21 -37 M25 -37 L34 -41',3.6,p.cj||p.hair||'#2b1c18');eyes(g,o.e||'#ffe9b0',15,-34,14,2);
  ln(g,'M25 -30 L28 -20 M34 -15 L30 -16',2);ln(g,'M12 -24 C14 -18 18 -14 18 -8',1.8,'rgba(12,5,20,.7)');ln(g,'M20 -5 L31 -6',2.5);ln(g,'M22 -1 L29 -2',1.6,'rgba(12,5,20,.6)');ink(g,'M-12 -34 C-6 -40 0 -34 -2 -26 C-4 -20 -10 -20 -12 -26Z',p.s,{s:2,lw:2.6,h:0});if(o.cic)ln(g,'M17 -45 L12 -20',2.2,'#7a2a2a');};
const capucha=(g,c,p,e,o={})=>{ink(g,o.pico?'M-36 20 C-50 -18 -46 -58 -40 -74 C-24 -78 -10 -88 8 -84 C24 -80 40 -60 45 -38 C42 -12 30 8 22 22 C0 30 -22 30 -36 20Z':'M-38 20 C-52 -20 -40 -70 -6 -84 C14 -88 36 -66 44 -38 C41 -12 30 8 22 22 C0 30 -22 30 -38 20Z',c,{s:12});
  blk(g,'M4 -66 C26 -64 40 -48 40 -33 C36 -10 26 6 11 11 C-4 -8 -8 -46 4 -66Z');blk(g,'M-20 12 C-28 -18 -20 -50 -6 -68 C-14 -40 -14 -14 -6 14Z','rgba(12,5,20,.5)');if(e){g.save();g.globalAlpha=.3;blk(g,'M8 -40 C18 -46 32 -44 36 -32 C32 -12 24 0 14 2 C6 -10 4 -26 8 -40Z','#5a3a44');g.restore();eyes(g,e,16,-33,13,3);blk(g,'M9 -42 L22 -36 L22 -40Z M27 -36 L38 -41 L30 -42Z');}
  ln(g,'M4 -67 C26 -65 41 -49 41 -33 C37 -10 27 7 11 12',5.4);ln(g,'M4 -67 C26 -65 41 -49 41 -33 C37 -10 27 7 11 12',3,o.g||c);};
const HEAD={
 capucha(g,p){capucha(g,p.c,p,p.eye||'#ff5a4a',{g:p.trim});},
 ciervo(g,p){ink(g,'M-32 16 C-46 -26 -28 -66 2 -68 L24 -50 L18 14Z',p.f,{s:10});for(let i=0;i<7;i++)ln(g,`M${-32+i*5} ${8-i*4} l-9 12`,3);blk(g,'M0 -40 L30 -36 L22 6 L4 8Z');eyes(g,p.gl||'#7dffc0',12,-24,11,2.2);ink(g,'M-10 -58 C6 -72 24 -66 32 -54 L52 -30 C54 -22 46 -18 38 -22 L18 -34 C4 -36 -10 -44 -10 -58Z',p.b,{s:6});dot(g,18,-50,5,INK);ln(g,'M40 -26 L36 -18 M46 -24 L43 -17',2.4);
  [['M-4 -62 C-24 -84 -30 -104 -22 -130 M-22 -90 L-46 -104 M-26 -108 L-10 -122'],['M12 -66 C16 -92 30 -104 32 -132 M20 -92 L46 -100 M28 -110 L16 -126']].forEach(a=>{ln(g,a[0],11);ln(g,a[0],6,p.b);});},
 tormenta(g,p){capucha(g,p.c,p,p.gl,{g:p.g});[[-34,-92,-24],[-10,-108,-8],[18,-106,10],[42,-86,26]].forEach(([x,y,a])=>{g.save();g.translate(x,y);g.rotate(a/57);glow(g,p.gl,7,()=>blk(g,'M0 -18 L7 0 L0 14 L-7 0Z',p.gl));ink(g,'M0 -18 L7 0 L0 14 L-7 0Z','#bfe6ff',{s:4,h:0,lw:2.6});g.restore();});},
 velo(g,p){ink(g,'M-34 26 C-46 -20 -30 -66 6 -68 C30 -66 36 -46 36 -30 L36 -8 L30 24 C10 34 -16 34 -34 26Z',p.c2,{s:12});ln(g,'M10 -40 C16 -14 12 8 10 26 M22 -40 C28 -14 24 8 24 22',2);ln(g,'M-30 -36 C-4 -46 20 -46 36 -38',7,p.g);glow(g,p.gl,12,()=>{blk(g,'M8 -30 C16 -38 28 -38 34 -29 C28 -22 16 -21 8 -30Z',p.gl);});blk(g,'M20 -35 L24 -29 L20 -23 L17 -29Z');glow(g,p.gl,6,()=>{g.strokeStyle=p.g;g.lineWidth=4;g.beginPath();g.ellipse(-2,-84,34,9,-.12,0,7);g.stroke();});},
 demonio(g,p){ink(g,'M-20 -52 C-52 -56 -70 -86 -52 -116 C-54 -90 -34 -82 -8 -72Z',p.b,{s:6});capucha(g,p.c,p,p.gl,{g:p.g});ink(g,'M8 -70 C36 -74 54 -96 44 -124 C38 -102 24 -94 0 -86Z',p.b,{s:5});ln(g,'M20 -84 l6 8 M31 -94 l7 6 M-36 -74 l-5 8',2.4);glow(g,p.gl,6,()=>ln(g,'M14 -12 L18 -8 L22 -12 L26 -8 L30 -13',2.4,p.gl));},
 polilla(g,p){capucha(g,p.c,p,null,{g:p.g});for(const[x,y,r]of[[12,-40,3.4],[24,-42,3],[17,-30,2.6],[28,-31,2.4],[22,-21,2]])glow(g,p.gl,7,()=>dot(g,x,y,r,p.gl));ln(g,'M0 -76 C-6 -104 -26 -114 -44 -108 M14 -74 C20 -102 42 -110 56 -100',4);for(let i=0;i<5;i++){ln(g,`M${-10-i*7} ${-98-i*2.4} l-3 12 M${24+i*7} ${-96-i*1.6} l2 12`,2.4);}},
 craneo(g,p){craneo(g,p);},
 yelmoHueso(g,p){craneo(g,p);ink(g,'M-28 -20 C-36 -56 -10 -76 12 -72 C30 -68 38 -54 38 -44 L-4 -40 L-8 -8Z',p.m,{s:8});ln(g,'M-26 -34 C-4 -46 18 -48 38 -46',3.4,p.g);},
 velas(g,p){capucha(g,p.c,p,p.gl,{g:p.g});ink(g,'M-34 -58 C-12 -78 22 -78 40 -56 L36 -46 C18 -62 -8 -62 -30 -46Z',p.g,{s:4,lw:3.4});[[-26,-60,26],[-8,-70,34],[12,-70,30],[31,-60,22]].forEach(([x,y,h])=>{ink(g,`M${x-5} ${y} L${x-5} ${y-h} L${x+5} ${y-h} L${x+5} ${y}Z`,'#e8dcb8',{s:3,h:0,lw:3});glow(g,p.gl,12,()=>blk(g,`M${x-4} ${y-h-1} C${x-7} ${y-h-10} ${x} ${y-h-12} ${x} ${y-h-20} C${x+7} ${y-h-11} ${x+7} ${y-h-6} ${x+4} ${y-h-1}Z`,p.gl));});},
 hueco(g,p){ink(g,'M-28 10 L-32 -40 C-28 -66 -8 -74 12 -72 C32 -66 40 -46 46 -30 L30 -22 L30 6 L14 14Z',p.m,{s:10});blk(g,'M2 -44 L38 -38 L44 -29 L2 -28Z');eyes(g,p.gl,16,-35,13,3);ln(g,'M30 -20 L10 -14 M30 -12 L12 -6 M29 -3 L14 2',2.6);ink(g,'M-10 -72 C-20 -104 -58 -108 -80 -76 C-62 -80 -56 -66 -60 -50 C-46 -64 -30 -62 -22 -52Z',p.c,{s:7});},
 rey(g,p){HEAD.hueco(g,p);ink(g,'M-30 -48 L-40 -96 L-20 -72 L-10 -112 L4 -74 L20 -114 L26 -70 L48 -94 L38 -44 C16 -54 -8 -54 -30 -48Z',p.g,{s:6});glow(g,p.gl,8,()=>{dot(g,4,-62,4,p.gl);dot(g,24,-60,3,p.gl);});},
 obispo(g,p){ink(g,'M-20 14 L-22 -24 C-24 -50 -6 -60 12 -56 C30 -52 34 -38 32 -28 L40 -14 L30 -12 L34 18 C24 30 6 26 -4 20Z',p.s,{s:9});blk(g,'M2 -42 L34 -40 L32 -22 L4 -22Z');eyes(g,p.gl,14,-31,13,3.4);blk(g,'M10 -6 L34 -10 L34 16 L14 16Z','#2a0810');ln(g,'M14 -5 L14 2 M20 -6 L20 1 M26 -7 L26 0 M17 15 L17 9 M23 15 L23 9 M29 15 L29 9',2.6,'#e4dbb8');ink(g,'M-26 -44 L-34 -104 L4 -156 L42 -100 L40 -42 C16 -54 -6 -54 -26 -44Z',p.c2,{s:11});ln(g,'M4 -146 L6 -54 M-20 -92 L32 -92',6,p.g);ln(g,'M-26 -50 C-4 -60 20 -60 40 -48',7,p.g);glow(g,p.gl,8,()=>dot(g,5,-92,6,p.gl));ink(g,'M-24 -44 C-44 -10 -40 30 -52 60 L-28 56 C-20 24 -18 -10 -14 -40Z',p.c2,{s:5});},
};
function craneo(g,p){ink(g,'M-20 -14 C-30 -44 -12 -64 10 -62 C32 -60 38 -42 34 -26 L36 -14 L28 -8 L27 0 L8 0 L4 -10Z',p.b,{s:8});blk(g,'M6 -38 C14 -42 20 -38 19 -28 C16 -20 8 -22 6 -28Z M24 -37 C32 -39 36 -34 34 -26 C30 -20 25 -24 24 -30Z M20 -20 L25 -20 L23 -12Z');eyes(g,p.eye||p.gl||'#ff7a3a',13,-31,15,2.5);ink(g,'M4 -4 L28 -2 L27 12 C18 18 6 14 0 4Z',p.b,{s:4,lw:3});ln(g,'M10 -4 L10 5 M15 -3 L15 6 M20 -3 L20 6 M25 -2 L25 5',2);}
const hoja=(g,L,w,c,o={})=>ink(g,`M${-w} -14 L${-w*.92} ${-L+w*2} L${w*.1} ${-L} L${w} ${-L+w*1.6} L${w} -14Z`,c,{s:w*.7,r:2,h:0,ra:.9,...o});
const palo=(g,a,b,w,c)=>ink(g,`M${-w} ${a} L${-w*.8} ${b} L${w*.8} ${b} L${w} ${a}Z`,c,{s:w*.8,h:0,lw:3.4});
const WPN={
 totem(g,p){palo(g,120,-120,6,'#5f452d');ink(g,'M-20 -96 L20 -96 L24 -150 L-24 -150Z','#7b5836',{s:7});blk(g,'M-14 -134 L-2 -130 L-4 -122 L-14 -124Z M14 -134 L2 -130 L4 -122 L14 -124Z');glow(g,p.gl,7,()=>{dot(g,-8,-128,2.4,p.gl);dot(g,8,-128,2.4,p.gl);});ln(g,'M-12 -108 L-6 -114 L0 -108 L6 -114 L12 -108',3);ink(g,'M-24 -148 C-54 -160 -58 -190 -46 -206 C-40 -186 -26 -176 0 -172 C26 -176 40 -186 46 -206 C58 -190 54 -160 24 -148Z',p.b,{s:7});ln(g,'M-18 -96 C-26 -70 -20 -56 -28 -42 M16 -96 C24 -76 18 -60 24 -48',3,'#8b2f2a');blk(g,'M-34 -48 L-22 -44 L-30 -18Z M18 -52 L30 -48 L26 -22Z','#c9c0a0');},
 maza(g,p){palo(g,34,-96,5,'#6a4a2e');for(const a of[-1,1])ink(g,`M${a*4} -92 L${a*24} -104 L${a*24} -136 L${a*4} -146Z`,p.m,{s:5,lw:3.6});ink(g,'M-10 -90 L10 -90 L11 -148 L0 -160 L-11 -148Z',p.g,{s:5,lw:3.6});},
 martillo(g,p){palo(g,56,-120,5.4,'#6a4a2e');ink(g,'M-40 -112 L36 -118 L42 -164 L-38 -160 L-54 -136Z',p.m,{s:9});ln(g,'M-22 -113 L-22 -160 M20 -117 L20 -163',4,p.g);glow(g,'#ffd36a',9,()=>ln(g,'M0 -128 L0 -152 M-8 -143 L8 -143',4,'#ffe7a0'));palo(g,-108,-176,5,p.g);},
 daga(g,p){ink(g,'M-5 -10 C-9 -40 -4 -62 10 -80 C14 -56 10 -30 7 -10Z','#c9ced8',{s:4,h:0,ra:.9,lw:3.4});palo(g,14,-8,3.6,p.l);ink(g,'M-12 -13 L13 -13 L12 -7 L-11 -7Z',p.g,{s:2,h:0,lw:3});},
 hoz(g,p){palo(g,22,-26,4.4,'#6a4a2e');ink(g,'M-5 -24 C-20 -56 -6 -96 36 -100 C60 -98 70 -80 70 -68 C54 -84 30 -84 16 -68 C8 -56 8 -40 7 -24Z','#a8b09a',{s:6,ra:.9});glow(g,p.gl,6,()=>{ln(g,'M22 -94 C48 -98 62 -84 68 -74',3,p.gl);dot(g,66,-58,3,p.gl);dot(g,62,-44,2,p.gl);});},
 ballesta(g,p){ink(g,'M-8 40 L-7 -70 L7 -70 L8 40Z','#6a4a2e',{s:5});ink(g,'M-62 -36 C-40 -72 40 -72 62 -36 L52 -40 C30 -58 -30 -58 -52 -40Z',p.m,{s:4});ln(g,'M-58 -38 L0 -14 L58 -38',2.2,'#e4dbb8');palo(g,-4,-104,2.6,'#8a6a44');ink(g,'M-7 -98 L0 -118 L7 -98Z','#c9ced8',{s:2,h:0,lw:3});ln(g,'M2 14 L16 22',4);},
 bastonFuego(g,p){palo(g,118,-120,5,'#4b3426');ink(g,'M-22 -118 L-30 -152 L-16 -140 L0 -146 L16 -140 L30 -152 L22 -118 L8 -106 L-8 -106Z',p.g,{s:6});glow(g,p.gl,20,()=>blk(g,'M-18 -142 C-30 -170 -8 -180 -10 -208 C10 -194 8 -178 16 -186 C28 -168 24 -150 14 -140Z','#ff7a1e'));blk(g,'M-8 -144 C-14 -162 0 -168 0 -184 C12 -170 10 -154 6 -143Z','#ffe08a');},
 bastonRayo(g,p){palo(g,118,-124,5,'#38405a');ln(g,'M-4 -120 C-34 -136 -34 -176 -10 -194 M4 -120 C34 -136 36 -172 20 -188',11);ln(g,'M-4 -120 C-34 -136 -34 -176 -10 -194 M4 -120 C34 -136 36 -172 20 -188',6,p.g);glow(g,p.gl,18,()=>blk(g,'M0 -206 L14 -166 L0 -132 L-14 -166Z',p.gl));ink(g,'M0 -206 L14 -166 L0 -132 L-14 -166Z','#a6dcff',{s:6,h:0,lw:3});},
 bastonRuna(g,p){palo(g,118,-122,5,'#3c2f4e');glow(g,p.gl,12,()=>{g.strokeStyle=p.gl;g.lineWidth=3;g.beginPath();g.arc(0,-160,24,0,7);g.stroke();});g.strokeStyle=INK;g.lineWidth=12;g.beginPath();g.arc(0,-160,34,0,7);g.stroke();g.strokeStyle=p.g;g.lineWidth=7;g.beginPath();g.arc(0,-160,34,0,7);g.stroke();ink(g,'M-12 -178 L12 -178 L3 -160 L12 -142 L-12 -142 L-3 -160Z','#d8c8ff',{s:4,h:0,lw:3});for(let i=0;i<6;i++){const a=i*1.047;dot(g,34*Math.cos(a),-160+34*Math.sin(a),3,INK);}},
 bastonSol(g,p){palo(g,118,-126,5,'#7a6340');glow(g,'#ffd36a',16,()=>{for(let i=0;i<10;i++){const a=i*.628;ln(g,`M${22*Math.cos(a)} ${-156+22*Math.sin(a)} L${(i%2?34:42)*Math.cos(a)} ${-156+(i%2?34:42)*Math.sin(a)}`,5,'#ffdf8a');}dot(g,0,-156,18,'#ffe9b0');});ink(g,'M-18 -156 C-18 -180 18 -180 18 -156 C18 -132 -18 -132 -18 -156Z',p.g,{s:6});ln(g,'M0 -170 L0 -142 M-10 -158 L10 -158',4,'#fff3c8');},
 craneoBaston(g,p){palo(g,118,-122,5,'#3d332c');ln(g,'M0 -118 C-12 -108 -10 -96 0 -92 M0 -90 C10 -82 10 -70 0 -66',4,p.b);g.save();g.translate(-6,-124);craneo(g,p);g.restore();glow(g,p.gl,16,()=>blk(g,'M-14 -188 C-22 -206 -4 -212 -4 -232 C12 -216 22 -206 14 -186Z',p.gl));},
 guadana(g,p){palo(g,120,-150,5,'#4a3a2c');ink(g,'M-8 -138 C20 -180 74 -186 116 -140 C78 -156 40 -148 12 -122Z','#9aa390',{s:8,ra:.95});ln(g,'M20 -154 C56 -170 90 -160 112 -142',2.6,'#dfe8cf');ln(g,'M-8 -128 L10 -136',8,p.g);ln(g,'M0 -100 C-10 -90 -6 -70 -14 -56',3,p.gl);},
 grimorio(g,p){libro(g,p);},
 estoque(g,p){hoja(g,158,4.4,'#dfe4ec');palo(g,18,-10,3.6,p.l);ink(g,'M-16 -14 C-18 6 -8 20 6 22 C-4 10 -4 0 16 -10Z',p.g,{s:3,h:0,lw:3.4});},
 vela(g,p){palo(g,60,-60,4.4,'#5f452d');ink(g,'M-16 -58 L16 -58 L10 -70 L-10 -70Z',p.g,{s:3,lw:3});ink(g,'M-7 -68 L-8 -96 L7 -96 L8 -68Z','#e8dcb8',{s:3,h:0,lw:3});glow(g,p.gl,18,()=>blk(g,'M-6 -98 C-10 -112 0 -116 0 -130 C10 -116 10 -106 6 -98Z',p.gl));},
 arco(g,p){g.rotate(-1.32);ln(g,'M-6 -96 C34 -60 34 60 -6 96',11);ln(g,'M-6 -96 C34 -60 34 60 -6 96',6,'#7a5836');ln(g,'M-6 -94 L-34 0 L-6 94',2,'#e4dbb8');ln(g,'M-34 0 L62 0',4);ln(g,'M-34 0 L62 0',2,'#a88a5a');blk(g,'M56 -7 L76 0 L56 7Z','#c9ced8');},
 campana(g,p){palo(g,120,-150,6,'#5f452d');ln(g,'M0 -148 C30 -160 50 -150 54 -130',7);ln(g,'M0 -148 C30 -160 50 -150 54 -130',4,p.g);ink(g,'M30 -80 C38 -92 36 -120 54 -130 C72 -120 70 -92 80 -80Z',p.g,{s:7});dot(g,54,-76,7,INK);glow(g,p.gl,12,()=>dot(g,54,-76,4.4,p.gl));ln(g,'M-12 -120 L12 -120 M0 -172 L0 -150 M-14 -160 L14 -160',6,p.g);}
};
function libro(g,p){ink(g,'M-34 -22 C-20 -30 -8 -28 0 -20 C10 -28 22 -30 36 -22 L38 16 C22 10 10 12 0 20 C-10 12 -22 10 -36 16Z',p.c2||'#4a2030',{s:5});ink(g,'M-29 -24 C-18 -31 -7 -28 0 -21 L0 13 C-9 6 -20 5 -30 9Z','#d9caa0',{s:4,h:0,lw:2.6});ink(g,'M31 -24 C20 -31 8 -28 0 -21 L0 13 C9 6 21 5 33 9Z','#e8dab0',{s:4,h:0,lw:2.6});ln(g,'M-23 -15 L-7 -12 M-23 -7 L-7 -4 M8 -12 L25 -16 M8 -4 L26 -8',2,'#5a3a30');glow(g,p.gl,16,()=>{ln(g,'M0 -40 L0 -64 M-10 -34 L-18 -52 M10 -34 L18 -52',3,p.gl);dot(g,0,-28,4,p.gl);});}
const OFF={
 rodelaGigante(g,p){const q=new Path2D();q.ellipse(0,0,66,84,0,0,7);ink(g,q,p.wd||'#6d4b2c',{s:18});ln(g,'M-34 -70 L-34 70 M-12 -82 L-12 82 M14 -82 L14 82 M38 -68 L38 68',2.6);g.strokeStyle=INK;g.lineWidth=17;g.beginPath();g.ellipse(0,0,60,78,0,0,7);g.stroke();g.strokeStyle='#7e858f';g.lineWidth=11;g.stroke();for(let i=0;i<12;i++){const a=i*.5236;rivets(g,[[60*Math.cos(a),78*Math.sin(a)]],'#d9dee6');}g.save();g.translate(-12,28);g.scale(1.25,1.25);craneo(g,{b:'#d9cfae',eye:'#ff7a3a'});g.restore();[[-64,-30],[66,-30],[-62,38],[64,38]].forEach(([x,y])=>{const a=x<0?-1:1;ink(g,`M${x-a*8} ${y-8} L${x+a*22} ${y-4} L${x-a*8} ${y+10}Z`,p.b,{s:3,lw:3.4,h:0});});ln(g,'M-40 -50 L-22 -34 M22 -62 L40 -34 M30 44 L44 30',3);},
 sagrado(g,p){ink(g,'M-46 -66 C-20 -58 22 -58 50 -66 C54 -10 40 48 2 78 C-36 48 -50 -10 -46 -66Z',p.c,{s:14});ln(g,'M-38 -56 C-16 -50 20 -50 42 -56 C44 -8 32 40 2 66 C-28 40 -42 -8 -38 -56Z',4,p.g);glow(g,'#ffd36a',12,()=>{for(let i=0;i<8;i++){const a=i*.785;ln(g,`M${2+14*Math.cos(a)} ${-6+14*Math.sin(a)} L${2+30*Math.cos(a)} ${-6+30*Math.sin(a)}`,5,'#ffdf8a');}dot(g,2,-6,11,'#ffe9b0');});},
 daga(g,p){g.rotate(1.2);WPN.daga(g,p);},
 frasco(g,p){ink(g,'M-7 -30 L7 -30 L7 -14 C22 -6 22 18 0 20 C-22 18 -22 -6 -7 -14Z','#4b5a48',{s:5,h:0,lw:3.4});glow(g,p.gl,14,()=>blk(g,'M-14 2 C-6 -4 6 4 14 0 C16 12 8 17 0 17 C-8 17 -16 12 -14 2Z',p.gl));ink(g,'M-8 -38 L8 -38 L7 -28 L-7 -28Z','#8a6a44',{s:2,h:0,lw:3});},
 farol(g,p){ln(g,'M0 -22 C-10 -30 10 -30 0 -22 L0 -8',3.4,p.g);ink(g,'M-16 -8 L16 -8 L12 -18 L-12 -18Z',p.g,{s:3,h:0,lw:3});glow(g,p.gl||'#ffd36a',22,()=>blk(g,'M-12 -7 L12 -7 L12 24 L-12 24Z',p.gl||'#ffd98a'));ln(g,'M-13 -8 L-13 26 M0 -8 L0 26 M13 -8 L13 26',4);ink(g,'M-18 24 L18 24 L14 34 L-14 34Z',p.g,{s:3,h:0,lw:3});},
 libro(g,p){libro(g,p);},
 orbe(g,p){glow(g,p.gl,24,()=>dot(g,8,-16,13,p.gl));dot(g,8,-16,8,'#fff');},
 trampa(g,p){ln(g,'M0 -20 L0 20',4,'#8b919b');ink(g,'M-28 18 C-26 4 26 4 28 18 L24 26 C14 16 -14 16 -24 26Z',p.m,{s:4});for(let i=0;i<6;i++)blk(g,`M${-24+i*9} 14 l4 -14 l4 14z`,'#d9dee6');},
 calavera(g,p){g.save();g.scale(.62,.62);craneo(g,p);g.restore();glow(g,p.gl,14,()=>blk(g,'M-6 -40 C-12 -54 2 -58 2 -72 C12 -58 16 -50 10 -40Z',p.gl));},
 cuerno(g,p){ink(g,'M-20 14 C10 16 26 -4 30 -36 C40 0 20 34 -18 28Z',p.b,{s:5});ln(g,'M-8 15 L-6 28 M8 11 L14 23',4,p.g);}
};
const HOMB={
 hueso(g,p){HOMB.pieles(g,p);g.save();g.translate(-8,8);g.scale(.8,.8);craneo(g,p);g.restore();},
 pinchos(g,p){HOMB.placa(g,p);[[-22,-26,-30,-54,-8,-32],[4,-30,10,-60,18,-26]].forEach(a=>ink(g,`M${a[0]} ${a[1]} L${a[2]} ${a[3]} L${a[4]} ${a[5]}Z`,p.b||p.m,{s:3,lw:3.4,h:0}));}
};
const CAPA={
 pluma(g,p){for(let i=6;i>=0;i--){const x=-14-i*9,y=20+i*26;ink(g,`M${x+30} ${y-30} C${x-10} ${y-10} ${x-34} ${y+30} ${x-40} ${y+62} C${x-10} ${y+50} ${x+26} ${y+20} ${x+38} ${y-10}Z`,p.cp||p.c2,{s:9});}}
};
// piezas sueltas de criaturas
const BICHO={
};
const HU={rot:'#5a1c1c',oro:'#c79a4b',cu:'#4d3524',ac:'#7e8796',hue:'#d6c9a4',piel:'#c08a68',osc:'#2a2433'};
const base={m:HU.ac,g:HU.oro,l:HU.cu,s:HU.piel,b:HU.hue,c:'#3a3f55',c2:'#7a2028',f:'#5a4634',gl:'#ffb04a'};
const M=(o,p,up)=>({torso:'cuero',low:'faldon',legs:1,arm:'cuero',st:'uno',sc:1,...o,p:{...base,...p},up});
// 6 clases × 3 ramas. `up` = lo que cambia al dominar la rama
const MODELOS={
 guerrero:[
  M({n:'Baluarte',torso:'placas',low:'placas',arm:'placa',head:'yelmo',homb:'placa',wpn:'espada',off:'torre',offF:1,st:'escudo',sc:1.03},{c:'#2f4468',c2:'#2f4468',gm:HU.ac,t:'#4a5160'},{homb:'gigante',capa:'capa',sc:1.08}),
  M({n:'Duelista',torso:'cuero',low:'faldon',arm:'placa',head:'celada',homb:'placa',wpn:'mandobleFino',st:'dos',capa:'capa'},{c:'#4a2a30',c2:'#a32632',cp:'#8b1f2a',gm:HU.ac},{torso:'placas',homb:'pinchos',sc:1.04}),
  M({n:'Comandante',torso:'placas',low:'faldon',arm:'placa',head:'corona',homb:'placa',wpn:'bandera',st:'baston',capa:'capa'},{c:'#5a4a2a',c2:'#b5862e',cp:'#5c1f24',g:'#e0b85c',gm:'#6d7482'},{homb:'gigante',sc:1.05})],
 picaro:[
  M({n:'Asesino',head:'embozo',wpn:'daga',off:'daga',st:'dual',capa:'rota'},{c:'#2b2a38',c2:'#7a1f2a',cp:'#1f1c29',eye:'#ff4a4a',l:'#352a2a'},{homb:'pinchos',sc:1.03}),
  M({n:'Envenenador',head:'mascara',wpn:'hoz',off:'frasco',low:'jirones',st:'uno',homb:'manto'},{c:'#3a4a34',c2:'#59683a',gl:'#a8ff4a',m:'#7c8a70'},{capa:'rota',sc:1.03}),
  M({n:'Trampero',head:'sombrero',wpn:'ballesta',off:'trampa',st:'tiro',capa:'capa',homb:'manto'},{c:'#5a4530',c2:'#36504a',cp:'#36504a',fe:'#b5482e'},{homb:'pieles',sc:1.03})],
 barbaro:[
  M({n:'Muralla',torso:'desnudo',low:'pieles',arm:'piel',head:'cuernos',homb:'pieles',wpn:'hacha',off:'rodelaGigante',offF:1,st:'escudo',sc:1.12},{hair:'#8a4a24',war:'#2f5a7a',gm:0},{homb:'gigante',capa:'pluma',cp:'#4a3a30',sc:1.18}),
  M({n:'Carnicero',torso:'desnudo',low:'pieles',arm:'piel',head:'melena',wpn:'mandoble',st:'hombro',homb:'pieles',sc:1.12},{hair:'#3a2018',war:'#a3221f',s:'#b57a58'},{homb:'hueso',sc:1.18}),
  M({n:'Tótem',torso:'desnudo',low:'pieles',arm:'piel',head:'ciervo',wpn:'totem',off:'cuerno',st:'baston',homb:'pieles',capa:'pluma',sc:1.08},{f:'#6a5a44',cp:'#4d5a40',gl:'#7dffc0',war:'#3f9a78',s:'#a87a5c'},{homb:'hueso',sc:1.14})],
 mago:[
  M({n:'Piromante',torso:'tunica',low:'toga',legs:0,arm:'manga',head:'picudo',wpn:'bastonFuego',off:'orbe',st:'baston'},{c:'#7a2418',c2:'#c0601f',hair:'#b9a28c',gl:'#ff9a3a'},{homb:'manto',capa:'rota',cp:'#4a120f',sc:1.05}),
  M({n:'Tempestario',torso:'tunica',low:'toga',legs:0,arm:'manga',head:'tormenta',wpn:'bastonRayo',off:'orbe',st:'baston'},{c:'#24395f',c2:'#4a78a8',g:'#b9c6d8',gl:'#7ad0ff'},{homb:'manto',capa:'capa',cp:'#1a2745',sc:1.05}),
  M({n:'Rúnico',torso:'tunica',low:'toga',legs:0,arm:'manga',head:'velo',wpn:'bastonRuna',off:'libro',st:'baston'},{c:'#3a2a58',c2:'#6a559a',gl:'#c79aff'},{homb:'manto',capa:'capa',cp:'#251a3c',sc:1.05})],
 clerigo:[
  M({n:'Luminaria',torso:'tunica',low:'toga',legs:0,arm:'manga',head:'halo',wpn:'bastonSol',off:'libro',st:'baston'},{c:'#d8ccb0',c2:'#b5862e',g:'#e8c060',gl:'#ffe08a'},{homb:'manto',capa:'capa',cp:'#c9b98e',sc:1.05}),
  M({n:'Inquisidor',torso:'placas',low:'faldon',arm:'placa',head:'cruzado',homb:'placa',wpn:'martillo',st:'dos',sc:1.04},{c:'#c9bb98',c2:'#8b1f2a',gm:HU.ac},{homb:'gigante',capa:'capa',cp:'#8b1f2a',sc:1.09}),
  M({n:'Custodio',torso:'tunica',low:'toga',legs:0,arm:'placa',head:'mitra',homb:'placa',wpn:'maza',off:'sagrado',offF:1,st:'escudo'},{c:'#bfb79c',c2:'#3f6a78',gl:'#ffd98a'},{homb:'gigante',capa:'capa',cp:'#3f6a78',sc:1.06})],
 brujo:[
  M({n:'Pactista',torso:'tunica',low:'jirones',legs:0,arm:'manga',head:'demonio',wpn:'grimorio',off:'orbe',st:'libro',homb:'manto'},{c:'#40202e',c2:'#7a1f30',gl:'#ff4a5a',hd:'#8a5a5a',g:'#a8763e'},{homb:'pinchos',capa:'pluma',cp:'#2a121c',sc:1.06}),
  M({n:'Invocador',torso:'tunica',low:'jirones',legs:0,arm:'manga',head:'calavera',wpn:'craneoBaston',off:'calavera',st:'baston'},{c:'#26383a',c2:'#3f6a5c',gl:'#4affb0',hd:'#9aa890'},{homb:'hueso',f:'#2c3c38',capa:'rota',cp:'#182628',sc:1.05}),
  M({n:'Señor de plagas',torso:'tunica',low:'jirones',legs:0,arm:'manga',head:'polilla',wpn:'guadana',st:'baston',homb:'manto',capa:'rota'},{c:'#3a3a26',c2:'#6a6a34',cp:'#2a2a1c',gl:'#d8e84a',hd:'#8f9468'},{capa:'pluma',homb:'pinchos',sc:1.06})]
};
const ENEM={
 apestado:M({torso:'podrido',low:'jirones',legs:1,arm:'podrido',head:'zombi',st:'garra',sc:.96},{s:'#8a9a6a',c:'#4d4436',t:'#5c5040',bt:'#5c5040'}),
 ahogado:M({torso:'podrido',low:'toga',legs:0,arm:'podrido',head:'zombi',st:'garra',capa:'rota',sc:1.02},{s:'#6f9a9a',c:'#23474e',c2:'#1a343c',cp:'#1c3a40',t:'#2c4a4a',bt:'#2c4a4a',eye:'#c8fff4'}),
 lenador:M({torso:'cuero',low:'pieles',legs:1,arm:'piel',head:'saco',wpn:'hacha',st:'uno',homb:'pieles',sc:1.06},{s:'#8f8a70',c:'#4a3a28',f:'#4a4634',t:'#3c3226',bt:'#2e261c'}),
 ballestero:M({torso:'hueso',low:'jirones',legs:1,arm:'hueso',head:'yelmoHueso',wpn:'arco',st:'tiro',legk:'hueso',sc:.98},{c:'#3d3a4a',eye:'#ff7a3a'}),
 sectario:M({torso:'tunica',low:'toga',legs:0,arm:'manga',head:'velas',wpn:'vela',st:'baston',sc:.98},{c:'#5a1f2c',c2:'#2e1420',gl:'#ffb04a',s:'#8a7a6a'}),
 rata:{bicho:'rata',sc:1.05,p:{...base,f:'#5a4c44'}},
 bruto:M({torso:'mole',low:'faldon',arm:'piel',head:'saco',wpn:'cuchilla',st:'uno',sc:1.14},{s:'#a08a6a',c:'#7a6a50',c2:'#5a3a2a',t:'#5a4a38'}),
 hueco:M({torso:'placas',low:'placas',arm:'placa',head:'hueco',homb:'pinchos',wpn:'espada',off:'broquel',st:'escudo',offF:1,capa:'rota',sc:1.06},{m:'#4d5562',c:'#2a3444',cp:'#1d2530',gl:'#6ad8ff',g:'#7a8aa0',gm:'#4d5562',b:'#6d7482'}),
 bruja:M({torso:'tunica',low:'jirones',legs:0,arm:'manga',head:'capucha',wpn:'craneoBaston',off:'frasco',st:'baston',sc:.96},{c:'#3a3044',c2:'#5a4a66',gl:'#b6ff5a',eye:'#b6ff5a',hd:'#8a9a6a'}),
 talador:M({torso:'mole',low:'pieles',arm:'piel',head:'talador',homb:'pieles',wpn:'bigHacha',st:'hombro',sc:1.42},{s:'#96805e',f:'#3f4a34',t:'#4a3c2c'}),
 rey:M({torso:'placas',low:'placas',arm:'placa',head:'rey',homb:'gigante',wpn:'mandoble',st:'hombro',capa:'rota',sc:1.42},{m:'#3f4754',c:'#2a3a52',cp:'#22304a',gl:'#6ad8ff',g:'#9aa8bc',gm:'#3f4754',bl:'#6d8296'}),
 obispo:M({torso:'mole',low:'toga',legs:0,arm:'manga',head:'obispo',homb:'manto',wpn:'campana',off:'farol',st:'baston',capa:'rota',sc:1.4},{s:'#8f9a6c',c:'#6a4a6a',c2:'#8a2a4a',cp:'#3a2038',gl:'#c8ff4a',hd:'#8f9a6c'})
};
// posturas (grados; 0 = colgando, + = hacia delante; w = arma, 0 = vertical)
const K='x tr hr a1 a2 w b1 b2 o l1 s1 l2 s2'.split(' ');
const pz=s=>{const v=s.split(' ').map(Number),o={};K.forEach((k,i)=>o[k]=v[i]);return o;};
const POSES={
 uno:{idle:'0 5 0 -8 52 28 30 80 0 -16 -24 24 6',prep:'-22 -12 -4 -70 -130 -50 50 90 0 -8 -30 30 14',golpe:'46 24 6 78 92 104 -20 30 0 -42 -52 50 6',magia:'0 -4 -6 120 150 18 70 100 0 -16 -24 24 6',dano:'-26 -20 -18 -30 30 60 40 70 0 -4 -30 34 16'},
 garra:{idle:'0 14 6 24 70 0 40 88 0 -14 -26 26 4',prep:'-24 -10 -6 -40 -100 0 -20 -60 0 -8 -30 30 14',golpe:'48 30 8 88 96 0 70 100 0 -42 -52 50 6',magia:'0 -6 -10 120 150 0 110 140 0 -16 -24 24 6',dano:'-26 -20 -18 -30 30 0 40 70 0 -4 -30 34 16'},
 escudo:{idle:'0 7 0 -34 58 -26 36 78 0 -18 -28 26 6',prep:'-18 -8 -2 -76 -140 -56 50 88 -4 -8 -30 30 14',golpe:'46 22 4 80 94 100 10 60 -14 -42 -52 50 6',magia:'6 2 0 -20 30 8 62 92 0 -24 -36 34 8',dano:'-22 -14 -14 -36 20 40 34 70 6 -4 -30 34 16'},
 dos:{idle:'0 6 0 14 64 40 999 0 0 -18 -28 26 6',prep:'-24 -14 -4 -40 -120 -70 999 0 0 -8 -30 30 14',golpe:'54 28 8 70 86 112 999 0 0 -44 -54 52 6',magia:'0 -4 -6 40 100 4 999 0 0 -16 -24 24 6',dano:'-26 -20 -18 -20 40 70 999 0 0 -4 -30 34 16'},
 hombro:{idle:'0 6 2 -24 96 -52 24 60 0 -20 -28 28 6',prep:'-28 -18 -6 -90 -160 -92 40 80 0 -8 -30 32 14',golpe:'58 34 12 66 80 118 30 70 0 -46 -56 54 6',magia:'0 -10 -14 -70 -20 60 -60 -20 0 -20 -28 28 6',dano:'-24 -18 -16 -40 40 -20 40 70 0 -4 -30 34 16'},
 dual:{idle:'0 14 4 -14 52 62 44 88 10 -22 -40 34 4',prep:'-30 4 0 -80 -140 -20 -30 20 0 -14 -44 40 20',golpe:'64 34 8 84 94 96 70 92 -10 -48 -58 56 8',magia:'0 0 -4 100 140 20 100 140 0 -16 -24 24 6',dano:'-26 -20 -18 -30 30 60 40 70 0 -4 -30 34 16'},
 tiro:{idle:'0 4 0 20 74 72 40 84 0 -18 -26 24 6',prep:'-10 -4 0 50 90 88 80 92 0 -22 -30 28 8',golpe:'-16 -10 -4 62 96 84 82 96 0 -26 -36 30 10',magia:'0 6 4 60 80 100 100 120 0 -16 -24 24 6',dano:'-26 -20 -18 -10 40 60 40 70 0 -4 -30 34 16'},
 baston:{idle:'0 4 0 34 78 4 14 52 0 -14 -22 22 6',prep:'-16 -10 -8 100 130 -14 -20 30 0 -8 -26 28 12',golpe:'40 20 4 82 94 38 40 90 0 -36 -46 44 6',magia:'0 -8 -10 128 152 6 88 118 0 -16 -24 24 6',dano:'-24 -18 -16 10 60 -14 40 70 0 -4 -30 34 16'},
 libro:{idle:'0 4 6 16 88 8 40 96 0 -14 -22 22 6',prep:'-14 -8 -6 20 94 0 -40 -90 0 -8 -26 28 12',golpe:'30 16 4 20 90 6 84 94 0 -36 -46 44 6',magia:'0 -10 -14 40 110 -6 120 150 0 -16 -24 24 6',dano:'-24 -18 -16 -10 60 30 40 70 0 -4 -30 34 16'}
};
for(const a in POSES)for(const b in POSES[a])POSES[a][b]=pz(POSES[a][b]);
// de rodillas: la pierna cercana apoya la rodilla, la otra queda plantada
const ROD=pz('0 24 14 16 30 98 46 62 10 -4 -103 97 2'),RODD=pz('-14 6 -6 4 24 88 40 70 10 -4 -103 97 2');
const D=Math.PI/180;
class Muneco{
 constructor(spec,dom){ if(dom&&spec.up){const{cp,f,...r}=spec.up;spec={...spec,...r,p:{...spec.p,...(cp?{cp}:{}),...(f?{f}:{})}};}
  this.s=spec;this.dom=dom;const p=spec.p,P=this.P={};
  if(spec.bicho){P.cu=piece(g=>BICHO.ratCuerpo(g,p));P.ca=piece(g=>BICHO.ratCabeza(g,p));P.pa=piece(g=>BICHO.pata(g,p));this.h=170*spec.sc;}
  else{const A=ARM[spec.arm];P.t=piece(g=>TORSO[spec.torso](g,p));P.low=piece(g=>LOWER[spec.low](g,p));P.h=piece(g=>HEAD[spec.head](g,p));P.u=piece(g=>A.u(g,p));P.f=piece(g=>A.f(g,p));
   if(spec.legs){P.th=piece(g=>(spec.legk?LEG.hueso:LEG.thigh)(g,p));P.sh=piece(g=>(spec.legk?LEG.huesoPie:LEG.shin)(g,p));}
   if(spec.wpn)P.w=piece(g=>WPN[spec.wpn](g,p),.35);if(spec.off)P.o=piece(g=>OFF[spec.off](g,p),.35);if(spec.homb)P.hm=piece(g=>HOMB[spec.homb](g,p));if(spec.capa)P.cp=piece(g=>CAPA[spec.capa](g,p));this.h=330*spec.sc;}
  this.q=null;this.fase=Math.random()*6;this.pose='idle';this.vel=9;}
 dib(g,a,x,y,rot,sx=1,sy=1){if(!a)return;g.save();g.translate(x,y);g.rotate(rot);if(sx!==1||sy!==1)g.scale(sx,sy);g.drawImage(a.c,a.x,a.y,a.w,a.h);g.restore();}
 // tela: la pieza se dibuja en franjas que ondean más cuanto más abajo
 ola(g,a,x,y,rot,sx,sy,t,am){if(!a)return;const H=a.c.height,n=am>6?24:am>4?16:8,q0=Math.max(0,Math.min(H,Math.floor((-a.y+.16*(a.y+a.h))*SS)));g.save();g.translate(x,y);g.rotate(rot);g.scale(sx,sy);if(q0>0)g.drawImage(a.c,0,0,a.c.width,q0,a.x,a.y,a.w,q0/SS);for(let i=0;i<n;i++){const s0=q0+Math.floor((H-q0)*i/n),s1=Math.min(H,q0+Math.floor((H-q0)*(i+1)/n)+1),u=Math.max(0,(a.y+(s0+s1)/2/SS)/(a.y+a.h)),d=(Math.sin(t*2.1-u*3.4)+.4*Math.sin(t*3.7-u*5))*am*u*u;g.drawImage(a.c,0,s0,a.c.width,s1-s0,a.x+d,a.y+s0/SS,a.w,(s1-s0)/SS);}g.restore();}
 luz(g,x,y,r,c,al){if(!Muneco.br)Muneco.br={};let o=Muneco.br[c];if(!o){o=Muneco.br[c]=document.createElement('canvas');o.width=o.height=96;const q=o.getContext('2d'),e=q.createRadialGradient(48,48,0,48,48,48);e.addColorStop(0,c+'cc');e.addColorStop(.4,c+'44');e.addColorStop(1,c+'00');q.fillStyle=e;q.fillRect(0,0,96,96);}g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=al;g.drawImage(o,x-r,y-r,r*2,r*2);g.restore();}
 // t en segundos, dt; par = desplazamiento de cámara para separar capas
 // caído: tendido y sin color. Se dibuja una sola vez
 yace(g){if(!this.yo){const o=document.createElement('canvas'),e=1.5;o.width=560*e;o.height=360*e;const q=o.getContext('2d');this.caida=false;const v=this.vel;this.vel=1e6;this.rod=false;this.pose='dano';q.save();q.translate(420*e,236*e);q.scale(e,e);q.rotate(-1.42);const W=this.P;this.P={...W,w:null,o:null};this.draw(q,0,1);this.P=W;q.restore();this.vel=v;this.pose='idle';this.caida=true;const f=document.createElement('canvas');f.width=o.width;f.height=o.height;const z=f.getContext('2d');z.filter='grayscale(.72) brightness(.62)';z.drawImage(o,0,0);z.filter='none';this.yo=f;}g.drawImage(this.yo,-295,-262,560,360);}
 draw(g,t,dt,par=0){if(this.caida){this.yace(g);return;}const s=this.s,P=this.P;g.save();g.scale(s.sc,s.sc);t+=this.fase;const br=Math.sin(t*2),cae=this.rod&&(this.pose==='idle'||this.pose==='dano');this.kn=(this.kn||0)+((cae?1:0)-(this.kn||0))*(1-Math.exp(-dt*9));const kn=this.kn;
  if(s.bicho){const at=this.pose==='golpe'?1:this.pose==='prep'?-1:this.pose==='dano'?-.7:0;this.q=(this.q||0)+(at-(this.q||0))*Math.min(1,dt*this.vel*1.6);const q=this.q;g.translate(q*46,20*kn);g.rotate(-q*.12+.07*kn);if(kn>.01)g.scale(1+.05*kn,1-.12*kn);
    this.anc={ch:[0,(-62+22*kn)*s.sc],hd:[88*s.sc,(-82+26*kn)*s.sc],r:0};this.dib(g,P.pa,44+par*2,-44+kn*8,-.1-q*.5-kn*1.1);this.dib(g,P.pa,-62+par*2,-44,.1);this.dib(g,P.cu,0,-46+br*1.6,-q*.1);this.dib(g,P.pa,26,-44+kn*8,.12-q*.6-kn*1.25);this.dib(g,P.pa,-78,-44+kn*8,-.1+kn*1.1);this.dib(g,P.ca,66-par*2,-72+br*2.6,q*.16+br*.03);g.restore();return;}
  const T=cae?(this.pose==='dano'?RODD:ROD):POSES[s.st][this.pose]||POSES[s.st].idle;if(!this.q)this.q={...POSES[s.st].idle};const q=this.q,k=1-Math.exp(-dt*this.vel);for(const i of K){if(T[i]===999){q[i]=999;continue;}if(q[i]===999)q[i]=40;q[i]+=(T[i]-q[i])*k;}
  const id=this.pose==='idle'?1:.25,tr=(q.tr+br*1.1*id)*D;
  const LT=62,LS=70;let hy;if(s.legs)hy=-Math.max(LT*Math.cos(q.l1*D)+LS*Math.cos(q.s1*D),LT*Math.cos(q.l2*D)+LS*Math.cos(q.s2*D));else hy=-134*(1-.42*kn)+Math.abs(q.x)*.16;hy+=br*1.6*id;
  const hx=q.x,rt=(x,y)=>[hx+x*Math.cos(tr)-y*Math.sin(tr),hy+x*Math.sin(tr)+y*Math.cos(tr)];
  const big=s.torso==='mole'?1.35:s.torso==='desnudo'||s.torso==='placas'?1.15:1;
  const [n0,n1]=rt(8,-104),[s0,s1]=rt(-18*big,-90),[f0,f1]=rt(26*big,-90);
  const lar=s.low==='toga'||s.low==='jirones'?Math.min(1,-hy/134):1;this.anc={ch:rt(6,-58).map(v=>v*s.sc),hd:[(n0+6)*s.sc,(n1-34)*s.sc],r:tr};
  if(P.cp)this.ola(g,P.cp,s0+12+par*4,s1-2,(-q.tr*.35+Math.sin(t*1.3)*1.6-q.x*.12)*-D+(q.x*.1*D),1,Math.min(1,(-s1+4)/206),t,8);
  // brazo cercano -> posición del arma
  const e0=s0-Math.sin(-q.a1*D)*50,e1=s1+Math.cos(q.a1*D)*50,h0=e0+Math.sin(q.a2*D)*48,h1=e1+Math.cos(q.a2*D)*48,wr=(q.w+br*1.4*id)*D;
  let b1=q.b1,b2=q.b2;
  if(q.b1===999){const gd=30,tx=h0-Math.sin(wr)*gd,ty=h1+Math.cos(wr)*gd,dx=tx-f0,dy=ty-f1,d=Math.min(97,Math.max(20,Math.hypot(dx,dy))),ang=Math.atan2(dx,dy),c=Math.acos(Math.min(1,(d/2)/49.5));b1=(ang-c)/D;b2=(ang+c)/D;}
  const g0=f0+Math.sin(b1*D)*50,g1=f1+Math.cos(b1*D)*50,o0=g0+Math.sin(b2*D)*48,o1=g1+Math.cos(b2*D)*48;
  const lejos=()=>{this.dib(g,P.u,f0+par*2,f1,-b1*D);this.dib(g,P.f,g0+par*2,g1,-b2*D);};
  const cosa=()=>{if(P.o)this.dib(g,P.o,o0+(s.offF?14-par*3:par*2),o1+(s.offF?10:-4),(q.o+q.tr*.4)*D);};
  lejos();if(P.o&&!s.offF)cosa();
  if(s.legs){for(const[l,z,x]of[[q.l2,q.s2,12+par],[q.l1,q.s1,-12]]){const a=hx+x,kx=a+Math.sin(l*D)*LT,ky=hy+Math.cos(l*D)*LT;this.dib(g,P.sh,kx,ky,-z*D*(.8+.2*kn));this.dib(g,P.th,a,hy,-l*D);}}
  this.dib(g,P.t,hx,hy,tr);this.ola(g,P.low,hx,hy,(s.legs?q.tr*.25*(1-kn):-q.x*.12)*D+Math.sin(t*1.6)*.01,1+.16*kn*(lar<1?1:0),lar,t+1,s.legs?3:5);
  this.dib(g,P.h,n0-par*1.2,n1,(q.tr*.35+q.hr+br*.9*id)*D);
  if(s.offF)cosa();
  if(P.w){this.dib(g,P.w,h0-par*2,h1,wr);const L=LUCES[s.wpn];if(L){const c=Math.cos(wr),n=Math.sin(wr),f=.55+.16*Math.sin(t*9)+.1*Math.sin(t*15.3);this.luz(g,h0+L[0]*c-L[1]*n,h1+L[0]*n+L[1]*c,L[2]*(1+.05*Math.sin(t*11)),s.wpn==='bastonSol'?'#ffd36a':s.p.gl,f);}}
  this.dib(g,P.u,s0-par*1.5,s1,-q.a1*D);this.dib(g,P.f,e0-par*2,e1,-q.a2*D);if(P.hm&&!this.rota)this.dib(g,P.hm,s0-par*2.4,s1-4,tr*.6-q.a1*.12*D);
  this.mano=[h0*s.sc,h1*s.sc];g.restore();}
}
if(typeof window!=='undefined')Object.assign(window,{MODELOS,ENEM,Muneco,piece,ink,ln,blk,glow,dot,noise,INK});
