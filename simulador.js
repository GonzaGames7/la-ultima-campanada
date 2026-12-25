// SIMULADOR: juega partidas enteras sin pantalla, con el mismo motor que el juego. No lo carga index.html.
// node simulador.js [partidas por tipo de jugador] [--aj "código que retoca ENEMIGOS, ZONAS, INFO…"] [--json]
const W=require('worker_threads'),os=require('os');
Object.assign(globalThis,require('./datos.js'),require('./motor.js'),require('./casa.js'),require('./historia.js'));
const az=()=>Math.random(),uno=L=>L[Math.floor(az()*L.length)];
// qué hace con los caídos: 'criterio' = reanima cuando puede y suelta si pesan demasiado; 'cargar' = nunca suelta; 'soltar' = los suelta en cuanto caen
globalThis.LINEA='criterio';
// ---------- cómo juega cada tipo ----------
// ruido = cuánto se equivoca al elegir; cad = cuánto valora preparar la cadena; mira = si elige camino, mejoras y descanso con cabeza
const JUG={torpe:{ruido:0,cad:0,mira:0,azar:1},novato:{ruido:16,cad:0,mira:0},medio:{ruido:6,cad:.6,mira:.6},experto:{ruido:1,cad:1,mira:1}};
const exi=(c,D)=>{const i=CLASES.indexOf(c),r=[(i+5)%6,(i+4)%6];for(const d of D){if(d[0]===c)r.push(CLASES.indexOf(d[1]));if(d[1]===c)r.push(CLASES.indexOf(d[0]));}return r;};
const amenaza=e=>(e.d.jefe?1.6:1)*(e.d.at.reduce((a,b)=>a+(b.dmg||8)*(b.area?2:1)*b.w,0)/e.d.at.reduce((a,b)=>a+b.w,0));
function valora(C,x,s,t,J){const mi=CLASES.indexOf(x.cls),lib=C.H.filter(h=>h!==x&&!h.hecho),apr=lib.filter(h=>exi(h.cls,C.duos).includes(mi)).length;let v=0;
 if(s.a){const ts=C.afect(x,s,t);let enl=false;ts.forEach(q=>{const p=C.prever(x,s,q,s.area),d=p.d*(1-p.esq/100);v+=Math.min(d,q.hp+q.esc);if(d>=q.hp+q.esc)v+=8+amenaza(q)*.7*(q.acc>0?1.4:1);else v+=amenaza(q)*.25*d/q.max;if(p.ga!=null)enl=true;
   if(s.deja&&!q.st[mi]&&!q.blq[mi]&&d<q.hp)v+=J.cad*((apr?13:3)+(mi===2?6:mi===4?8:mi===5?4:2))/(ts.length>1?1.6:1);});
  if(s.salta)v+=s.salta;if(!enl&&!s.area&&!s.mueve&&C.cad>0)v-=J.cad*C.cad*3;if(s.para&&t.acc>0)v+=amenaza(t)*(t.d.jefe?1:.8);if(s.mueve&&!t.d.jefe)v+=3;if(s.ls)v+=Math.min(x.max-x.hp,10);if(s.sacr)v-=s.sacr*(x.hp<30?2:.6);if(s.contagia&&C.E.length>1)v+=6;if(s.mieG)v+=C.H.reduce((a,h)=>a+Math.min(h.miedo,-s.mieG),0)*.15;
 }else{const q=s.yo?x:t,pel=C.E.reduce((a,e)=>a+(e.acc>0?amenaza(e):0),0)/C.H.length;
  if(s.cura)v+=Math.min(q.max-q.hp,s.cura)*(q.hp/q.max<.4?1.7:.9);if(s.esc)v+=Math.min(s.esc,pel*1.3+(s.provoca?8:0));if(s.escG)v+=s.escG*C.H.length*.6;if(s.mie)v+=Math.min(q.miedo,-s.mie)*(q.miedo>65?1.2:.3);if(s.evade)v+=pel*.6+8;if(s.bonoG)v+=s.bonoG*lib.length*1.1;if(s.otra)v+=21+(INFO[q.cls].w||0)*2;}
 return v;}
function juega(C,J){
 if(J.azar){const x=C.H.find(h=>!h.hecho),L=habilidades(x.h),s=[uno(L),...L].find(s=>!C.usable(x,s));return s?C.actuar(x,s,C.objetivos(x,s)[0]):C.pasar(x);}
 if(C.perd&&!C.perd.vuelto&&C.perd.hp>0&&J.mira){const q=C.E.length===1||C.E.length===2&&az()<.6;const x=C.H.filter(h=>!h.hecho).sort((a,b)=>b.miedo-a.miedo)[0];if(q&&az()<J.mira+.2)return C.llamar(x);}const e=J.ruido;let m=null;
 for(const x of C.H){if(x.hecho)continue;for(const s of habilidades(x.h)){if(C.usable(x,s))continue;for(const t of C.objetivos(x,s)){if(J.mira===1&&t===C.perd&&!s.area&&C.E.length>1)continue;const v=valora(C,x,s,t,J)+(az()+az()-1)*e;if(!m||v>m.v)m={v,x,s,t};if(s.area)break;}}
  const v=6+(x.miedo>70?10:0)*J.mira+(az()-.5)*e;if(!m||v>m.v)m={v,x};
  if(J.mira){const i=C.F.indexOf(x);for(const d of[-1,1]){const y=C.F[i+d];if(!y)continue;const bien=(h,p)=>h.caido?0:habilidades(h.h).filter(s=>s.a&&(s.de.includes(p)||p===C.F.length&&s.de.some(q=>q>p))).length;const g=bien(x,i+d+1)+bien(y,i+1)-bien(x,i+1)-bien(y,i+d+1);if(g>1){const w=5+g*3;if(w>m.v)m={v:w,x,d};}}}}
 if(LINEA==='soltar'&&J.mira)for(const x of C.H)if(!x.hecho){const y=C.vecinosCaidos(x)[0];if(y&&C.E.reduce((a,e)=>a+e.hp,0)>70)return C.soltar(x,y);}
 return m.s?C.actuar(m.x,m.s,m.t):m.d&&C.cambiar(m.x,m.d)||C.pasar(m.x);}
function pelea(r,tipo,J,S){const C=new Combate(r.her,encuentro(r,tipo),opcC(r,tipo));
 if(tipo==='jefe'){const e=C.E.find(e=>e.d.jefe);if(r.dec.includes(DEBIL[e.k][0])){e.hp=Math.round(e.max*DEBIL_VIDA);S.debil=1;}}
 let n=0;while(!C.fin&&n++<900){const q=C.toca();if(q==='ronda')C.finRonda();else if(q==='E')C.enemigo();else juega(C,J);}
 const k=r.zona+tipo,z=S.pel[k]=S.pel[k]||{n:0,g:0,r:0,v:0,m:0,c:0};z.n++;z.r+=C.ronda;z.c+=C.maxCad;if(tipo==='jefe'){const q=S.pel[k+(S.debil?'D':'N')]=S.pel[k+(S.debil?'D':'N')]||{n:0,g:0};q.n++;if(C.fin==='gana')q.g++;}
 S.debil=0;if(C.fin!=='gana')return false;z.g++;z.m+=r.her.filter(h=>h.hp<=0&&!h.caido).length;trasCombate(r);if(C.perd){const c=C.perd.d.perdido;resuelvePerdido(CS,r,c,!!C.perd.vuelto);S.per=(S.per||0)+1;S.perOk=(S.perOk||0)+!!C.perd.vuelto;if(C.perd.vuelto&&r.her.length<4){const h=candidatos({...r,sueltos:[],perd:CLASES.filter(q=>q!==c).map(cls=>({cls}))})[0];if(h)recluta(r,h);}}z.v+=salud(r);return true;}
let CS=CASA0();
// ---------- lo que pasa fuera del combate ----------
function mejora(r,n,J){for(let i=0;i<n;i++){const o=ofertas(r);if(!o.length)return;const v=q=>q.t==='duo'?3:(q.k===3?4:q.k===0?3:2)+(r.her.find(h=>h.id===q.h).rama===q.r?1.5:0);aplicar(r,az()<J.mira?o.slice().sort((a,b)=>v(b)-v(a))[0]:uno(o));}}
const salud=r=>enPie(r).reduce((a,h)=>a+h.hp/h.max,0)/enPie(r).length,susto=r=>enPie(r).reduce((a,h)=>a+h.miedo,0)/enPie(r).length,caidos=r=>r.her.filter(h=>h.caido);
const encaja=(r,c)=>r.her.reduce((a,h)=>a+(exi(h.cls,[]).includes(CLASES.indexOf(c.cls)))+(exi(c.cls,[]).includes(CLASES.indexOf(h.cls))),0)+(INFO[c.cls].ord<=2&&!r.her.some(h=>INFO[h.cls].ord<=2)?2:0);
const elige=(r,L,J)=>az()<J.mira?L.slice().sort((a,b)=>encaja(r,b)-encaja(r,a))[0]:uno(L);
function hoja(r,V){const i=HOJAS[r.zona].findIndex((_,i)=>!V.has('h'+r.zona+i));if(i>=0)V.add('h'+r.zona+i);}
function suceso(r,J,V,S){const Z=SUCESOS.filter(q=>q.z===r.zona),N=Z.filter(q=>!r.suc.includes(q.id)),k=N.find(q=>q.jefe),P=N.length?N:Z,s=k&&az()<.6?k:uno(P);r.suc.push(s.id);
 const O=s.o.filter(o=>!o[2]||enPie(r).some(h=>h.cls===o[2])),val=x=>{const f=x=>(x.cura||0)*(1-salud(r))*2-(x.dano||0)*(salud(r)<.5?1.4:.5)-(x.mie||0)*(susto(r)>45?.7:.25)+(x.rel?16:0)+(x.mejora?13:0)+(Object.values(DEBIL).some(d=>d[0]===x.dec)?14:0)+(x.hoja?2:0);return x.prob!=null?x.prob*f(x.si)+(1-x.prob)*f(x.no):f(x.si);};
 const o=(az()<J.mira?O.slice().sort((a,b)=>val(b[1])-val(a[1]))[0]:uno(O))[1],x=o.prob!=null&&az()>o.prob?o.no:o.si;
 if(x.cura||x.dano||x.mie)todos(r,(x.cura||0)-(x.dano||0),x.mie||0);if(x.rel)darReliquia(r);if(x.dec&&!r.dec.includes(x.dec))r.dec.push(x.dec);if(x.hoja)hoja(r,V);if(x.mejora)mejora(r,1,J);}
function taberna(r,J,solo){const c=candidatos(r);if(!c.length){if(!solo)todos(r,.2,-25);return;}const k=caidos(r);if(k.length&&!solo&&LINEA!=='cargar'&&c.length&&(LINEA==='soltar'||az()<J.mira)){recluta(r,elige(r,c,J),k[0]);return;}if(r.her.length<4){recluta(r,elige(r,c,J));return;}if(solo)return;if(az()<J.mira||az()<.5)todos(r,.2,-25);else if(c.length)recluta(r,uno(c),uno(enPie(r)));}
function partida(eq,J,V,S,r0){const r=r0||nuevaPartida(eq);r.dec=[];r.suc=[];S.ini=eq.map(e=>e[0]);
 while(true){if(r0&&!J.azar&&!J.mira&&r.zona<2&&r.capa>=ultima(r)&&salud(r)<.6&&az()<.6)return{g:0,r,casa:1};if(r0&&J.mira&&!r.en&&r.capa>=0&&r.zona<2&&(caidos(r).length>1||salud(r)<(r.capa>=ultima(r)?.45:.3))&&az()<J.mira)return{g:0,r,casa:1};if(r.capa>=ultima(r)){r.zona++;r.capa=-1;r.nodo=0;if(r.zona>2){r.zona=2;return{g:1,r};}}
  if(LINEA==='soltar')for(const h of caidos(r))sueltaH(r,h);else if(LINEA==='criterio')while(caidos(r).length>1&&az()<J.mira)sueltaH(r,caidos(r)[0]);S.car+=caidos(r).length;S.nod++;
  revela(r);const L=salidas(r),M=r.mapa[r.zona][r.capa+1],sa=salud(r);
  const gusto=i=>{const n=M[i];if(!seVe(n))return 5+az()*3;return{combate:sa>.55?7:2,elite:sa>.75&&r.her.length>3?8:0,pozo:caidos(r).length?15:sa<.7?11:3,taberna:r.her.length<4||caidos(r).length?14:sa<.5?7:2,suceso:6,cofre:10,campamento:5,jefe:5}[n.t]+az();};
  // mira también lo que viene detrás en cada ruta
  const valor=(c,i)=>{const G=r.mapa[r.zona],n=G[c][i],v=!seVe(n)?6:{combate:4,elite:sa>.6&&r.her.length>3?6:2,pozo:caidos(r).length||sa<.7?10:5,taberna:r.her.length<4?14:4,suceso:6,cofre:9,campamento:0,jefe:0}[n.t];return v+(G[c+1]?.75*Math.max(...n.s.map(j=>valor(c+1,j))):0);};
  // globalThis.RUTA='Camino real' obliga a empezar cada zona por esa ruta
  const ob=globalThis.RUTA?L.findIndex(j=>M[j].ruta===RUTA):-1;const i=ob>=0?L[ob]:az()<J.mira?L.slice().sort((a,b)=>gusto(b)+valor(r.capa+1,b)-gusto(a)-valor(r.capa+1,a))[0]:uno(L);r.capa++;r.nodo=i;const n=M[i];n.v=1;const t=n.t;
  if(t==='combate'||t==='elite'||t==='jefe'){if(!pelea(r,t,J,S))return{g:0,r,t};if(t==='jefe')r.jef=r.zona+1;r.comb++;if(t!=='jefe')hoja(r,V);else if(r.capa>=ultima(r))todos(r,.3,-20);if(t!=='combate')darReliquia(r);mejora(r,t==='combate'?2:3,J);if(r.zona===0&&r.capa===0&&r.her.length<4)taberna(r,J,1);}
  else if(t==='pozo'){const k=caidos(r)[0];if(k&&(az()<J.mira||az()<.5))reanima(r,k,'pozo');else todos(r,.45,-15);}else if(t==='cofre')darReliquia(r);else if(t==='taberna')taberna(r,J);else if(t==='suceso')suceso(r,J,V,S);
  else if(t==='campamento'){const f=r.her.filter(h=>!V.has('c'+h.cls));if(f.length)V.add('c'+uno(f).cls);const k=caidos(r)[0];if(k&&(az()<J.mira||az()<.5))reanima(r,k,'campamento');else if(az()<J.mira?sa<.72||susto(r)>55:az()<.6)todos(r,.35,-30);else mejora(r,2,J);}}}
const equipoIni=()=>{const c=mezcla(CLASES).slice(0,2).sort((a,b)=>INFO[a].ord-INFO[b].ord);return c.map(k=>[k,Math.floor(az()*3)]);};
function tanda(n,j){const J=JUG[j],T={n,g:0,car:0,nod:0,mu:0,su:0,z:[0,0,0],muere:{},pel:{},ini:{},cls:{},ram:{},par:{},her:[0,0,0,0,0],sec:[]};let V=new Set(),k=0;
 const suma=(o,q,g)=>{const e=o[q]=o[q]||[0,0];e[0]++;e[1]+=g;};
 for(let i=0;i<n;i++){const S={pel:T.pel,car:0,nod:0},eq=equipoIni(),q=partida(eq,J,V,S);k++;T.g+=q.g;T.car+=S.car;T.nod+=S.nod;T.mu+=q.r.muertes;T.su+=q.r.sueltos.length;if(!q.g){T.z[q.r.zona]++;const m=q.r.zona+q.t;T.muere[m]=(T.muere[m]||0)+1;}
  eq.forEach(e=>{suma(T.ini,e[0],q.g);suma(T.ram,e[0]+e[1],q.g);});suma(T.par,eq.map(e=>e[0]).join('+'),q.g);
  if(q.r.zona>0||q.g){const zg=q.g;q.r.her.forEach(h=>suma(T.cls,h.cls,zg));T.her[q.r.her.length]++;}
  if(q.g&&V.size>=HOJAS.flat().length+CLASES.length){T.sec.push(k);V=new Set();k=0;}else if(k>=200){T.sec.push(200);V=new Set();k=0;}}
 return T;}
// ---------- campañas: varias salidas seguidas desde la misma casa ----------
function campana(n,j,sal=8){const J=JUG[j],T={n,bos:[],gan:[],jef:[],prim:[],per:0,perOk:0,vin:[],casa:0,mu:0};for(let i=0;i<sal;i++){T.bos[i]=T.gan[i]=T.jef[i]=T.vin[i]=0;}
 for(let q=0;q<n;q++){CS=CASA0();let b=0,g=0;const V=new Set();for(let i=0;i<sal;i++){const S={pel:{},car:0,nod:0},L=libres(CS),N=topeSalida(CS);let eq=mezcla(L).slice(0,N);
   if(J.mira&&az()<J.mira){const P=parejas(L).map(p=>[p,nivelV(CS.vin,...p)+az()*.5]).sort((a,b)=>b[1]-a[1])[0][0];eq=[...P,...mezcla(L.filter(c=>!P.includes(c)))].slice(0,N);}
   eq=eq.sort((a,b)=>INFO[a].ord-INFO[b].ord).map(c=>[c,Math.floor(az()*3)]);const rel=CS.jefes[0]?uno(RELIQUIAS).id:null,r0=sale(CS,eq,{rel});const R=partida(eq,J,V,S,r0);
   if(R.r.jef>0){T.jef[i]++;if(!b)b=i+1;}if(R.g){T.gan[i]++;if(!g)g=i+1;}T.casa+=!!R.casa;T.mu+=!R.g&&!R.casa;T.per+=S.per||0;T.perOk+=S.perOk||0;llega(CS,R.r,R.g?'gana':R.casa?'casa':'muere');T.vin[i]+=Object.values(CS.vin).reduce((a,v)=>a+v,0);}
  if(b)T.bos[b-1]++;T.prim.push(g||99);}
 return T;}
const junta=(a,b)=>{for(const k in b){if(Array.isArray(b[k])&&(k==='sec'||k==='prim'))a[k]=(a[k]||[]).concat(b[k]);else if(typeof b[k]==='object')a[k]=junta(a[k]||(Array.isArray(b[k])?[]:{}),b[k]);else a[k]=(a[k]||0)+b[k];}return a;};
const arg=process.argv,iA=arg.indexOf('--aj'),aj=iA>0?arg[iA+1]:'';
if(!W.isMainThread){if(W.workerData.aj)(0,eval)(W.workerData.aj);W.parentPort.postMessage(W.workerData.casa?campana(W.workerData.n,W.workerData.j):tanda(W.workerData.n,W.workerData.j));}
else if(require.main===module)(async()=>{const pc0=(a,b)=>b?(100*a/b).toFixed(0)+'%':'-',N=+arg[2]||2000,nu=Math.max(1,os.cpus().length),R={};
 for(const j in JUG){const P=await Promise.all(Array.from({length:nu},()=>new Promise((ok,no)=>{const w=new W.Worker(__filename,{workerData:{n:Math.ceil(N/nu),j,aj,casa:arg.includes('--casa')}});w.on('message',ok);w.on('error',no);})));R[j]=P.reduce(junta,{});}
 if(arg.includes('--casa')){const p=(L,n)=>L.map(v=>(100*v/n).toFixed(0).padStart(3)).join(' ');for(const j in R){const T=R[j];let a=0;const m=T.prim.sort((a,b)=>a-b);console.log(`\n== ${j} (${T.n} campañas de ${T.bos.length} salidas)\n  ya ha pasado el bosque alguna vez  ${p(T.bos.map(v=>a+=v),T.n)}\n  pasa el bosque en esa salida       ${p(T.jef,T.n)}\n  gana en esa salida                 ${p(T.gan,T.n)}\n  primera victoria: mediana salida ${m[m.length>>1]===99?'>'+T.bos.length:m[m.length>>1]} | se retiran ${(T.casa/T.n).toFixed(1)}, caen todos ${(T.mu/T.n).toFixed(1)} | perdidos encontrados ${(T.per/T.n).toFixed(1)}, recuperados ${pc0(T.perOk,T.per)} | vínculos ${T.vin.map(v=>(v/T.n).toFixed(1)).join(' ')}`);}return;}
 if(arg.includes('--json')){console.log(JSON.stringify(R));return;}
 const pc=(a,b)=>b?(100*a/b).toFixed(0)+'%':'-';
 for(const j in R){const T=R[j],s=T.sec.sort((a,b)=>a-b);console.log(`\n== ${j}: gana ${pc(T.g,T.n)} de ${T.n} | cae en zona ${T.z.map(v=>pc(v,T.n)).join(' ')} | final secreto, mediana ${s[s.length>>1]??'-'} partidas | caídas ${(T.mu/T.n).toFixed(1)}, soltados ${(T.su/T.n).toFixed(1)}, lugares con un caído a cuestas ${pc(T.car,T.nod)}`);
  console.log('  peleas  '+Object.entries(T.pel).filter(([k])=>/[a-z]$/.test(k)).sort().map(([k,p])=>`${k} ${pc(p.g,p.n)} (${(p.r/p.n).toFixed(1)}r, vida ${pc(p.v,p.g)}, caen ${(p.m/(p.g||1)).toFixed(1)}, cad ${(p.c/p.n).toFixed(1)})`).join('\n          '));
  console.log('  jefe normal/debilitado  '+[0,1,2].map(z=>['N','D'].map(q=>{const p=T.pel[z+'jefe'+q]||{};return pc(p.g,p.n);}).join('/')).join('  '));
  const f=o=>Object.entries(o).sort((a,b)=>b[1][1]/b[1][0]-a[1][1]/a[1][0]).map(([k,v])=>`${k} ${pc(v[1],v[0])}`).join(', ');
  console.log('  clase inicial  '+f(T.ini));console.log('  clase al final '+f(T.cls));if(j!=='novato'){console.log('  rama inicial   '+f(T.ram));console.log('  pareja         '+f(T.par));}}
})();
