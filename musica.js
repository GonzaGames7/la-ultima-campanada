// MÚSICA Y VOCES: todo se sintetiza, no hay archivos de audio.
// Cada función recibe el contexto de audio, así que se puede probar también sin altavoces (OfflineAudioContext).
const nota=(raiz,s)=>raiz*Math.pow(2,s/12);
function ruidoDe(a){const b=a.createBuffer(1,a.sampleRate,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;}
function ecoDe(a,seg=2.8){const n=Math.floor(a.sampleRate*seg),b=a.createBuffer(2,n,a.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let y=0;for(let i=0;i<n;i++){const t=i/n;y+=(Math.random()*2-1-y)*(.55-.45*t);d[i]=y*Math.pow(1-t,3);}}const c=a.createConvolver();c.buffer=b;return c;}

// ---------- instrumentos ----------
const INS={
 // cuerdas o coro que entran despacio
 manto(m,t,f,dur,v,coro){const a=m.a,g=a.createGain(),l=a.createBiquadFilter();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(1.4,dur*.35));g.gain.setValueAtTime(v,t+dur*.7);g.gain.linearRampToValueAtTime(.0001,t+dur+.5);
  l.type=coro?'bandpass':'lowpass';l.frequency.setValueAtTime(coro?560:420,t);l.frequency.linearRampToValueAtTime(coro?760:900,t+dur*.5);l.frequency.linearRampToValueAtTime(coro?540:400,t+dur);l.Q.value=coro?1.6:.6;
  for(const d of[-6,5]){const o=a.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;o.connect(l);o.start(t);o.stop(t+dur+.6);}
  l.connect(g);g.connect(m.bus);g.connect(m.eco);},
 // caja de música
 caja(m,t,f,v){const a=m.a;for(const[r,k,d]of[[1,1,1.7],[3.01,.22,.7],[5.4,.08,.25]]){const o=a.createOscillator(),g=a.createGain();o.frequency.value=f*r;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*k,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(m.bus);g.connect(m.eco);o.start(t);o.stop(t+d+.05);}},
 // la campana del Obispo, lejos o encima
 campana(m,t,f,v){const a=m.a;for(const[r,k,d]of[[.5,.5,5],[1,1,4.2],[1.19,.55,3.4],[1.5,.3,2.6],[2,.5,2.4],[2.76,.18,1.4],[4.1,.08,.8]]){const o=a.createOscillator(),g=a.createGain();o.frequency.value=f*r;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v*k,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(m.bus);g.connect(m.eco);o.start(t);o.stop(t+d+.05);}},
 // cuerda grave a golpes de arco
 arco(m,t,f,v,dur=.2,br=900){const a=m.a,g=a.createGain(),l=a.createBiquadFilter();l.type='lowpass';l.Q.value=2;l.frequency.setValueAtTime(br,t);l.frequency.exponentialRampToValueAtTime(180,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);for(const d of[-7,7]){const o=a.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;o.connect(l);o.start(t);o.stop(t+dur+.03);}l.connect(g);g.connect(m.bus);},
 // metal que lleva la melodía en los combates
 trompa(m,t,f,v,dur){const a=m.a,g=a.createGain(),l=a.createBiquadFilter();l.type='lowpass';l.frequency.setValueAtTime(300,t);l.frequency.linearRampToValueAtTime(1300,t+.12);l.frequency.linearRampToValueAtTime(600,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.06);g.gain.setValueAtTime(v,t+dur*.7);g.gain.linearRampToValueAtTime(.0001,t+dur+.1);for(const[k,d]of[[1,-4],[1,4],[.5,0]]){const o=a.createOscillator();o.type='sawtooth';o.frequency.value=f*k;o.detune.value=d;o.connect(l);o.start(t);o.stop(t+dur+.15);}l.connect(g);g.connect(m.bus);g.connect(m.eco);},
 tambor(m,t,v,f=92){const a=m.a,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.45,t+.16);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.42);o.connect(g);g.connect(m.bus);g.connect(m.eco);o.start(t);o.stop(t+.45);INS.soplo(m,t,.05,v*.35,'lowpass',900);},
 soplo(m,t,d,v,tipo,f){const a=m.a,s=a.createBufferSource(),l=a.createBiquadFilter(),g=a.createGain();s.buffer=m.ru;l.type=tipo;l.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(l);l.connect(g);g.connect(m.bus);s.start(t,Math.random()*.5);s.stop(t+d+.02);},
 hierro(m,t,v){for(const f of[523,811,1370,2210]){const a=m.a,o=a.createOscillator(),g=a.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(v*.25,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(m.bus);g.connect(m.eco);o.start(t);o.stop(t+.25);}}
};

// ---------- piezas ----------
// El motivo de la campana: cuatro notas. Suena en la caja de música, en las trompas y, al final, en mayor.
const MOTIVO=[0,3,2,-5],RAIZ=[146.83,130.81,164.81];                       // re, do, mi: una nota por zona
const ACORDES=[[0,3,7],[-4,0,3],[5,8,12],[-5,-1,2]];                       // i, VI, iv, V
const FRASES=[[0,null,3,null,2,null,-5,null],[7,null,8,7,null,3,null,null],[0,null,3,null,7,null,2,null],[5,null,3,2,null,-1,null,null]];
// cada pieza: pulsos por minuto, pasos por compás y qué suena en el paso i del compás c
const PIEZAS={
 misterio:{ppm:58,n:8,paso(m,t,c,i,s,R){if(i===0&&c%2===0){const A=ACORDES[[0,1,2,3][(c/2)%4]];A.forEach((k,j)=>INS.manto(m,t,nota(R/2,k),s*16,.05,j===2));INS.manto(m,t,nota(R/4,A[0]),s*16,.075);}
   if(i===0&&c%4===0)INS.campana(m,t,R/2,.11);const f=FRASES[c%4][i];if(f!=null&&c%8>1)INS.caja(m,t,nota(R*2,f),.075);}},
 camino:{ppm:72,n:8,paso(m,t,c,i,s,R){const A=ACORDES[[0,0,1,3,0,2,1,3][Math.floor(c/2)%8]];if(i===0&&c%2===0){INS.manto(m,t,nota(R/2,A[0]),s*16,.055);INS.manto(m,t,nota(R/2,A[2]),s*16,.04,1);}
   if(i%2===0)INS.arco(m,t,nota(R/2,[A[0],A[2],A[1]+12,A[2]][i/2]),.05,.5,650);if(i===0||i===5)INS.tambor(m,t,.09,70);const f=FRASES[(c+1)%4][i];if(f!=null&&c%8>3)INS.caja(m,t,nota(R*2,f),.055);if(i===0&&c%16===8)INS.campana(m,t,R/2,.06);}},
 hoguera:{ppm:63,n:6,paso(m,t,c,i,s,R){const A=[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]][Math.floor(c/2)%4];if(i===0&&c%2===0)A.forEach(k=>INS.manto(m,t,nota(R/2,k),s*12,.045));INS.caja(m,t,nota(R,[A[0],A[1],A[2],A[1]+12,A[2],A[1]][i]),.05);if(i===0&&c%4>1)INS.caja(m,t,nota(R*2,[7,3][c%2]),.06);}},
 combate:{ppm:[126,118,134],n:16,paso(m,t,c,i,s,R,e){const b=c%24,flojo=b>=16&&b<20,A=ACORDES[[0,0,1,3][Math.floor(c/2)%4]],P=[0,null,0,0,3,null,0,null,0,null,0,0,2,null,-2,null][i];
   if(P!=null)INS.arco(m,t,nota(R/2,A[0]+P),flojo?.07:.12,.17,flojo?600:1100);if(!flojo&&(i===0||i===6||i===10))INS.tambor(m,t,i?.17:.26);if(i%4===2)INS.soplo(m,t,.04,.035,'highpass',5200);
   if(i===0&&c%2===0)A.forEach(k=>INS.manto(m,t,nota(R,k),s*32,.026));
   if(b>=8&&b<16&&i===0&&c%2===0){const k=[...MOTIVO][(b-8)/2];INS.trompa(m,t,nota(R,k),.05,s*20);INS.trompa(m,t+s*20,nota(R,k+(k<0?0:2)),.04,s*9);}
   if(flojo&&i%4===0)INS.caja(m,t,nota(R*2,MOTIVO[i/4]),.05);tension(m,t,i,R,e);}},
 // El Talador: despacio y a hachazos
 talador:{ppm:104,n:16,paso(m,t,c,i,s,R,e){const A=ACORDES[[0,0,3,1][c%4]];if(i%4===0||i===14)INS.arco(m,t,nota(R/2,A[0]),.15,.3,1000);if(i===0||i===3||i===8)INS.tambor(m,t,.28,80);if(i===4||i===12){INS.tambor(m,t,.16,150);INS.hierro(m,t,.09);}if(i===0&&c%2===0)A.forEach(k=>INS.manto(m,t,nota(R,k),s*32,.03));if(c%8>3&&i===0)INS.trompa(m,t,nota(R/2,MOTIVO[c%4]),.09,s*14);tension(m,t,i,R,e);}},
 // El Rey: un vals para una corte que ya no está
 rey:{ppm:138,n:12,paso(m,t,c,i,s,R,e){const A=ACORDES[[0,0,2,2,1,1,3,3][c%8]];if(i===0){INS.arco(m,t,nota(R/2,A[0]),.17,.42,900);INS.tambor(m,t,.24,76);}if(i===4||i===8){INS.arco(m,t,nota(R,A[1]),.05,.2,1300);INS.arco(m,t,nota(R,A[2]),.05,.2,1300);INS.soplo(m,t,.05,.03,'highpass',4000);}if(i===0&&c%2===0)A.forEach(k=>INS.manto(m,t,nota(R,k),s*24,.04,1));if(c%16>7&&i%4===0){const f=[0,3,7,8,7,3,5,8,12,7,8,5,3,2,0,3,2,-1,-1,2,7,2,-1,-5][(c%8)*3+i/4];INS.caja(m,t,nota(R*2,f),.075);}tension(m,t,i,R,e);}},
 // El Obispo: coro y campana encima
 obispo:{ppm:142,n:16,paso(m,t,c,i,s,R,e){const A=ACORDES[[0,1,2,3][Math.floor(c/2)%4]],P=[0,0,12,0,0,3,0,0,12,0,0,2,0,0,-1,0][i];INS.arco(m,t,nota(R/2,A[0]+P),.1,.13,1200);if(i===0||i===6||i===8||i===11||i===14)INS.tambor(m,t,i%8?.16:.27);if(i===0&&c%2===0){INS.campana(m,t,R/2,.14);A.forEach(k=>INS.manto(m,t,nota(R,k),s*32,.06,1));}if(c%8>3&&i===0)INS.trompa(m,t,nota(R,MOTIVO[c%4]),.06,s*15);tension(m,t,i,R,e);}},
 // la campana ha callado: el mismo motivo, en mayor y sin campana
 calma:{ppm:60,n:8,paso(m,t,c,i,s,R){const A=[[0,4,7],[5,9,12],[-3,0,4],[-5,-1,2]][Math.floor(c/2)%4];if(i===0&&c%2===0)A.forEach(k=>INS.manto(m,t,nota(R/2,k),s*16,.055));const f=[[0,null,4,null,2,null,7,null],[9,null,7,null,4,null,null,null],[0,null,4,null,7,null,12,null],[11,null,7,null,2,null,null,null]][c%4][i];if(f!=null)INS.caja(m,t,nota(R*2,f),.075);}},
 derrota:{ppm:46,n:8,paso(m,t,c,i,s,R){if(i===0)INS.campana(m,t,R/2,.17);if(i===0&&c%2===0)for(const k of[0,3,6])INS.manto(m,t,nota(R/4,k),s*16,.06);}}
};
// si alguien está a punto de caer o de quebrarse: latido y cuerda aguda temblando
function tension(m,t,i,R,e){if(!e.peligro)return;if(i===0||i===3)INS.tambor(m,t,.2,52);if(i%2===0)INS.arco(m,t,nota(R*2,i%4?1:0),.022,.12,2600);}

class Musica{
 constructor(a,salida){this.a=a;this.ru=ruidoDe(a);this.sal=a.createGain();this.sal.gain.value=1;this.sal.connect(salida);this.rev=ecoDe(a);const g=a.createGain();g.gain.value=.55;this.rev.connect(g).connect(this.sal);this.cl='';this.v=null;}
 // e = {n: pieza, z: zona, fase: 0|1, peligro}
 pide(e,t=this.a.currentTime){this.e=e;const cl=e?e.n+(e.z||0):'';if(cl===this.cl)return;this.cl=cl;const cae=e&&PIEZAS[e.n].n>=12?.5:1.8;if(this.v){const{bus,eco}=this.v;for(const g of[bus,eco]){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(1,t);g.gain.linearRampToValueAtTime(0,t+cae);}setTimeout(()=>{bus.disconnect();eco.disconnect();},(cae+6)*1000);}
  this.v=null;if(!e)return;const bus=this.a.createGain(),eco=this.a.createGain();for(const g of[bus,eco]){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+(cae<1?.15:1.6));}bus.connect(this.sal);eco.connect(this.rev);this.v={a:this.a,ru:this.ru,bus,eco,p:PIEZAS[e.n],i:0,c:0,t:t+.12};}
 // deja apuntadas las notas hasta el instante dado
 toca(hasta){const v=this.v,e=this.e;if(!v)return;const z=e.z||0;if(v.t<this.a.currentTime-.3)v.t=this.a.currentTime+.05;while(v.t<hasta){const ppm=(Array.isArray(v.p.ppm)?v.p.ppm[z]:v.p.ppm)*(e.fase?1.12:1),s=60/ppm/(v.p.n>=12?4:2);v.p.paso(v,v.t,v.c,v.i,s,RAIZ[z]*(e.fase?1.0595:1),e);v.t+=s;if(++v.i>=v.p.n){v.i=0;v.c++;}}}
 baja(k){this.sal.gain.setTargetAtTime(k,this.a.currentTime,.25);}
}

// ---------- voces ----------
// f: altura; v: vocal [formantes]; r: aliento; s: aspereza (Hz de temblor); m: material que suena al recibir; h: hueco (con eco)
const VOCAL={a:[730,1150,2500],o:[480,850,2400],u:[330,780,2300],e:[560,1750,2500],i:[300,2150,2900]};
const VOZ_DE={
 guerrero:{f:118,v:'o',r:.12,m:'metal'},picaro:{f:178,v:'e',r:.45,k:.7},clerigo:{f:142,v:'a',r:.18},barbaro:{f:84,v:'a',r:.25,s:34,k:1.45,g:1.25},mago:{f:156,v:'e',r:.15},brujo:{f:96,v:'u',r:.5,s:17,h:1,k:1.2},
 apestado:{f:98,v:'o',r:.4,s:24,k:1.35},rata:{f:880,v:'i',r:.15,chi:1,k:.7,g:2.2},bruja:{f:330,v:'e',r:.2,risa:1,k:.8,g:.8},bruto:{f:62,v:'o',r:.3,s:28,k:1.6,g:1.35},ballestero:{hueso:1},ahogado:{f:82,v:'u',r:.6,s:14,h:1,k:1.5},lenador:{f:76,v:'o',r:.35,s:22,k:1.4,g:1.1},sectario:{f:134,v:'u',r:.45,h:1,k:1.2},hueco:{f:74,v:'u',r:.6,h:1,m:'metal',k:1.3},
 talador:{f:58,v:'a',r:.35,s:30,k:1.9,g:1.4,h:1},rey:{f:88,v:'o',r:.45,s:11,h:1,k:1.7,g:1.25,m:'metal'},obispo:{f:70,v:'a',r:.4,s:19,h:1,k:1.9,g:1.35}
};
// q: 'ataca' | 'dano' | 'muere'
function grita(m,quien,q,t){const p=VOZ_DE[quien];if(!p)return;const a=m.a,az=.93+Math.random()*.14,G=(p.g||1)*({ataca:.5,dano:.55,muere:.6})[q];
 if(q!=='ataca'&&p.m==='metal'){for(const[f,d]of[[640,.3],[1130,.22],[1890,.16],[2970,.1]]){const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=f*az;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(m.bus);o.start(t);o.stop(t+d+.02);}}
 if(p.hueso){const n=({ataca:3,dano:4,muere:9})[q];for(let i=0;i<n;i++){const x=t+i*(q==='muere'?.07+i*.008:.045);INS.soplo(m,x,.035,.8*(1-i/n*.5),'bandpass',1500+Math.random()*1500);const o=a.createOscillator(),g=a.createGain();o.type='square';o.frequency.value=(420+Math.random()*380);g.gain.setValueAtTime(.09,x);g.gain.exponentialRampToValueAtTime(.0001,x+.04);o.connect(g).connect(m.bus);o.start(x);o.stop(x+.05);}return;}
 const D=({ataca:.26,dano:.3,muere:.85})[q]*(p.k||1),veces=p.risa&&q==='ataca'?4:p.chi&&q!=='muere'?2:1,d=veces>1?D*.55:D;
 for(let i=0;i<veces;i++){const x=t+i*d*1.05,f=p.f*az*(p.risa&&q==='ataca'?1-i*.07:1),s=a.createOscillator(),am=a.createGain(),g=a.createGain(),mez=a.createGain();
  s.type='sawtooth';const P=q==='ataca'?[.92,1.28,.8]:q==='dano'?[1.45,1.2,.72]:[1.35,1.05,.42];s.frequency.setValueAtTime(f*P[0],x);s.frequency.linearRampToValueAtTime(f*P[1],x+d*.25);s.frequency.exponentialRampToValueAtTime(f*P[2],x+d);
  if(p.s){const l=a.createOscillator(),lg=a.createGain();am.gain.value=.6;l.type='square';l.frequency.value=p.s;lg.gain.value=.4;l.connect(lg).connect(am.gain);l.start(x);l.stop(x+d);}
  const r=a.createBufferSource(),rg=a.createGain();r.buffer=m.ru;rg.gain.value=p.r;s.connect(am).connect(mez);r.connect(rg).connect(mez);
  VOCAL[p.v].forEach((F,j)=>{const b=a.createBiquadFilter(),bg=a.createGain(),abre=q==='dano'?1.12:1;b.type='bandpass';b.Q.value=[5,8,9][j];b.frequency.setValueAtTime(F*(p.chi?1.2:1)*abre,x);b.frequency.linearRampToValueAtTime(F*(q==='muere'?.75:.9),x+d);bg.gain.value=[1.6,.9,.4][j];mez.connect(b).connect(bg).connect(g);});
  g.gain.setValueAtTime(.0001,x);g.gain.linearRampToValueAtTime(G,x+.018);g.gain.setValueAtTime(G,x+d*.35);g.gain.exponentialRampToValueAtTime(.0001,x+d);g.connect(m.bus);if(p.h)g.connect(m.eco);
  s.start(x);s.stop(x+d);r.start(x,Math.random()*.4);r.stop(x+d);}
 if(quien==='obispo'&&q!=='ataca')INS.campana(m,t,73.4,.12);}
if(typeof window!=='undefined')Object.assign(window,{Musica,grita,VOZ_DE,PIEZAS});
