// MOTOR: reglas puras, sin dibujo. Cada acción devuelve una lista de sucesos que la pantalla anima.
if(typeof require!=='undefined'&&typeof window==='undefined')Object.assign(globalThis,require('./datos.js'));
const ex=(c,duos=[])=>{const i=CLASES.indexOf(c),r=[(i+5)%6,(i+4)%6];for(const d of duos){if(d[0]===c)r.push(CLASES.indexOf(d[1]));if(d[1]===c)r.push(CLASES.indexOf(d[0]));}return r;};
// EL CAÍDO: sigue atado, ocupa su puesto y pesa a los vecinos hasta que se le reanima o se le suelta
const PESO=.15,MIEDO_SOLTAR=15;   // −15 % de daño por cada caído al lado; miedo que da soltarlo
const REANIMA={pozo:[.6,.2,-5],campamento:[.6,.15,-10]};   // [vida con la que vuelve, vida y miedo para el resto]
// VÍNCULOS: nivel 0–3 entre dos clases. 1 = escudo al empezar, 2 = se aprovechan mejor, 3 = uno evita la caída del otro
const VINCULO=[['Desconocidos',''],['Conocidos','Si van juntos, empiezan cada combate con 5 de escudo.'],['Compañeros','Además, aprovechar lo que deja el otro hace 5 más de daño. Si la rueda no los une, salen de casa con su dúo aprendido.'],['Hermanos de cuerda','Además, una vez por combate, uno evita que el otro caiga.']];
const VIN_ESC=5,VIN_DANO=5;
const par=(a,b)=>[a,b].sort((x,y)=>CLASES.indexOf(x)-CLASES.indexOf(y)).join('+'),nivelV=(v,a,b)=>v?.[par(a,b)]||0;
let _id=1;
function nuevoHeroe(cls,rama){const h={id:_id++,cls,rama,nodos:[0,0,0],hp:0,max:0,miedo:0,cic:0};h.nodos[rama]=1;recalc(h,[]);h.hp=h.max;return h;}
function mods(h,rel=[]){const m={};const add=o=>{for(const k in o)m[k]=(m[k]||0)+o[k];};ARBOL[h.cls].forEach((r,i)=>{for(let k=1;k<h.nodos[i];k++)add(r.p[k-1][2]);});rel.forEach(r=>add(RELIQUIAS.find(x=>x.id===r).m));return m;}
function recalc(h,rel){const m=mods(h,rel),a=h.max;h.max=Math.max(20,INFO[h.cls].hp+(m.hp||0)-(h.cic||0));if(a&&h.max>a&&!h.caido)h.hp+=h.max-a;h.hp=Math.min(h.hp,h.max);return h;}
const habilidades=h=>[...INFO[h.cls].hab,...ARBOL[h.cls].filter((r,i)=>h.nodos[i]>0).map(r=>r.h)];
const vocacion=h=>{let b=h.rama;h.nodos.forEach((n,i)=>{if(n>h.nodos[b])b=i;});return b;};
class Combate{
 constructor(heroes,enem,{rel=[],duos=[],f=1,rnd=Math.random,dif=1,vin={},noche='clara'}={}){this.rnd=rnd;this.vin=vin;this.herm={};const N=this.N=NOCHES[noche]?.m||{};this.rel=rel;this.duos=duos;this.ronda=0;this.cad=0;this.maxCad=0;
  this.F=heroes.map(h=>({h,caido:!!h.caido||h.hp<=0,id:h.id,cls:h.cls,bando:'H',get hp(){return h.hp},set hp(v){h.hp=v},get max(){return h.max},get miedo(){return h.miedo},set miedo(v){h.miedo=v},m:mods(h,rel),esc:0,cds:{},hecho:false,evade:0,bono:0,fur:0,pest:0,prov:0,kx:0}));this.fila();
  const s=k=>this.H.reduce((a,x)=>a+(mods(x.h)[k]||0),0);this.eq={td:s('td'),ta:s('ta'),tg:s('tg'),tf:Math.min(60,s('tf'))};
  for(const x of this.H){x.m.crit=(x.m.crit||0)+(N.crit||0);x.m.dodge=(x.m.dodge||0)+(N.esqH||0);x.m.ch=(x.m.ch||0)+(N.ch||0);x.esc=this.eq.tg+(x.m.gs||0)+VIN_ESC*Math.min(2,this.H.filter(y=>y!==x&&this.v(x,y)>0).length);}
  this.E=enem.map(k=>{const d=ENEMIGOS[k],hp=Math.round(d.hp*f*dif);return{id:_id++,k,d,bando:'E',hp,max:hp,esc:0,st:[0,0,0,0,0,0],dot:[0,0,0,0,0,0],blq:{},acc:0,para:0,f:(1+(f-1)*.8)*(N.dan||1)};});this.perd=this.E.find(e=>e.d.perdido)||null;if(this.perd){this.perd.llam=0;this.perd.pide=this.llamadas();}this.nuevaRonda([]);this.turno='H';}
 v(x,y){return nivelV(this.vin,x.cls,y.cls);}
 // cuántas veces hay que llamar a un perdido: 5, 4 o 3 según lo unido que estuviera a alguien del grupo
 llamadas(){return 5-Math.min(2,Math.max(0,...this.H.map(h=>nivelV(this.vin,h.cls,this.perd.d.perdido))));}
 // gastar el turno en decir su nombre: cada vez duda y pierde una acción; a la última, vuelve en sí
 llamar(x){const p=this.perd;if(x.hecho||!p||p.hp<=0||p.vuelto)return null;x.hecho=true;p.llam++;const ev=[{k:'accion',x,s:{n:'Llamarle',id:'llama'},ts:[p]},{k:'llama',x:p,y:x,n:p.llam,de:p.pide}];if(p.acc>0)p.acc--;
  if(p.llam>=p.pide){p.vuelto=1;this.E.splice(this.E.indexOf(p),1);ev.push({k:'vuelve',x:p});for(const y of this.H)this.miedo(y,-15,ev);}this.turno='E';return ev;}
 // F = la fila entera, con los caídos; H = los que siguen en pie, en el mismo orden
 fila(){this.H=this.F.filter(x=>!x.caido);}
 peso(x){const i=this.F.indexOf(x);return(this.F[i-1]?.caido?1:0)+(this.F[i+1]?.caido?1:0);}
 pos(x){return(x.bando==='H'?this.F:this.E).indexOf(x)+1;}
 nuevaRonda(ev){this.ronda++;this.cad=0;for(const x of this.H){x.hecho=false;x.kx=0;x.prov=0;x.evade=0;x.bonoR=0;if(this.ronda>1)for(const k in x.cds)if(x.cds[k]>0)x.cds[k]--;if(x.m.gr)x.esc=Math.min(60,x.esc+x.m.gr);if(x.bloq){x.hecho=true;x.bloq=0;ev.push({k:'txt',x,t:'Paralizado de miedo',c:'#b9a0ff'});}}
  for(const e of this.E){e.acc=e.d.acc||1;e.blq={};e.act=false;}ev.push({k:'ronda',n:this.ronda});}
 get fin(){return!this.E.length?'gana':!this.H.length?'pierde':null;}
 orden(){return this.E.filter(e=>e.acc>0).sort((a,b)=>(a.st[1]>0)-(b.st[1]>0)||(b.d.acc||1)-(a.d.acc||1)&&b.acc-a.acc||this.pos(a)-this.pos(b));}
 // ¿a quién le toca? alternan héroe y enemigo
 toca(){if(this.fin)return'fin';const h=this.H.some(x=>!x.hecho),e=this.E.some(x=>x.acc>0);if(!h&&!e)return'ronda';if(this.turno==='H')return h?'H':'E';return e?'E':'H';}
 usable(x,s){if(x.hecho)return'Ya ha actuado';if(x.cds[s.id])return'Lista en '+x.cds[s.id]+(x.cds[s.id]>1?' rondas':' ronda');if(!s.de.includes(this.pos(x))&&!(x===this.H[this.H.length-1]&&s.de.some(d=>d>this.pos(x))))return'Solo desde el puesto '+s.de.join(', ');if(!this.objetivos(x,s).length)return'Sin objetivo';return'';}
 objetivos(x,s){if(s.yo)return[x];if(s.ali)return s.otra?this.H.filter(h=>h.hecho&&h!==x):this.H.slice();const r=this.E.filter((e,i)=>s.a.includes(i+1));return r.length?r:this.E.slice(-1);}
 afect(x,s,t){return s.area?this.objetivos(x,s):[t];}
 aprov(x,t){const l=ex(x.cls,this.duos).filter(i=>t.st[i]>0);return l.sort((a,b)=>t.st[a]-t.st[b])[0];}
 mult(x,sube=1){return Math.min(1.6+(x.m.ch||0)*2,1+(this.cad+sube)*(.15+(x.m.ch||0)));}
 calc(x,s,t,ga,{d=s.dmg,sube=1,cr=0}={}){const m=x.m;let v=d+INFO[x.cls].w+(m.dmg||0)*(s.area||s.veces?.5:1)+this.eq.td*(s.area||s.veces?.5:1)+(x.bono||0)+(x.bonoR||0)+(x.fur?4:0);
  if(ga>=0&&ga!=null)v+=12+(m.exp||0);if(t.hp<t.max*.4){v+=m.exe||0;if(s.ejec)v*=1.6;}if(!t.act)v+=m.ini||0;if(t.st[1]>0||ga===1)v+=3;if(ga>=0&&ga!=null&&nivelV(this.vin,x.cls,CLASES[ga])>=2)v+=VIN_DANO;
  if(ga>=0&&ga!=null)v*=this.mult(x,sube);if(cr)v*=1.5;v*=1-PESO*this.peso(x);const ar=Math.max(0,t.d.arm-(t.st[3]>0||ga===3?4:0));return Math.max(1,Math.round(v-ar));}
 prever(x,s,t,res){const ga=s.gasta&&!res?this.aprov(x,t):undefined;return{d:this.calc(x,s,t,ga)*(s.veces||1),ga,esq:t.st[0]>0||ga===0?0:t.d.esq+(this.N.esqE||0)};}
 dejar(x,t,i,ev,dur=2){if(!t||t.hp<=0||t.blq[i])return;const n=t.st.filter(v=>v>0).length;if(!t.st[i]&&n>=3){let o=-1;t.st.forEach((v,j)=>{if(v>0&&(o<0||v<t.st[o]))o=j;});t.st[o]=0;}t.st[i]=Math.max(t.st[i],dur+(x.m.dur||0));t.dot[i]=x.m.dot||0;ev.push({k:'estado',x:t,i});}
 herir(t,d,ev,o={}){let a=0;if(t.esc>0){a=Math.min(t.esc,d);t.esc-=a;d-=a;}t.hp=Math.max(0,t.hp-d);ev.push({k:'dano',x:t,d,abs:a,...o});return d;}
 cura(t,n,ev){const v=Math.min(t.max-t.hp,Math.round(n));if(v>0){t.hp+=v;ev.push({k:'cura',x:t,d:v});}}
 miedo(x,n,ev){if(x.hp<=0||!n)return;if(n>0)n=Math.round(n*(1-(this.eq.tf+(x.m.mr||0))/100)*(this.N.mie||1));x.miedo=Math.max(0,Math.min(100,x.miedo+n));ev.push({k:'miedo',x,d:n});if(x.miedo>=100){if(this.rnd()<.35){x.miedo=20;x.fur=1;x.esc+=10;ev.push({k:'quiebre',x,ok:1});}else{x.miedo=55;if(x.hecho)x.bloq=1;else x.hecho=true;ev.push({k:'quiebre',x,ok:0});for(const y of this.H)if(y!==x)this.miedo2(y,5,ev);}}}
 miedo2(x,n,ev){x.miedo=Math.min(95,x.miedo+n);ev.push({k:'miedo',x,d:n});}
 mover(t,n,ev){const L=t.bando==='H'?this.F:this.E;if(t.bando==='H'&&t.m.inm||t.d?.jefe)return;const i=L.indexOf(t),j=Math.max(0,Math.min(L.length-1,i+n));if(i<0||i===j)return;L.splice(i,1);L.splice(j,0,t);this.fila();ev.push({k:'mover',bando:t.bando});}
 // hermanos de cuerda: una vez por combate y pareja, el otro tira a tiempo
 sujeta(ev){for(const t of this.H)if(t.hp<=0){const y=this.H.find(y=>y!==t&&y.hp>0&&this.v(t,y)>=3&&!this.herm[par(t.cls,y.cls)]);if(y){this.herm[par(t.cls,y.cls)]=1;t.hp=1;ev.push({k:'hermano',x:t,y});}}}
 limpiar(ev,x){this.sujeta(ev);for(const L of[this.E,this.H])for(let i=L.length-1;i>=0;i--)if(L[i].hp<=0){const t=L[i];L.splice(i,1);if(t.bando==='H'){t.caido=true;t.pest=0;t.esc=0;t.hecho=true;}ev.push({k:'muere',x:t});
   if(t.bando==='H')for(const y of this.H)this.miedo(y,18,ev);else if(x&&x.hp>0){if(x.m.kh)this.cura(x,x.m.kh,ev);if(x.m.kf)for(const y of this.H)this.miedo(y,-x.m.kf,ev);if(x.m.kx&&!x.kx){x.kx=1;x.otra=1;}}}}
 actuar(x,s,t,res=false){const ev=[];x.hecho=true;x.otra=0;if(s.cd)x.cds[s.id]=s.cd+1;ev.push({k:'accion',x,s,ts:s.a?this.afect(x,s,t):s.ali?[t]:[x]});
  if(s.a){const ts=this.afect(x,s,t).slice(),mi=CLASES.indexOf(x.cls);let enl=false;
   const golpe=(t,d,prin)=>{if(t.hp<=0)return;const ga=s.gasta&&!res&&prin?this.aprov(x,t):undefined,da=1+Math.floor(this.rnd()*20),cr=da>20-(1+Math.round(((x.m.crit||0)+(s.crit||0))/5));
     if(!(t.st[0]>0||ga===0)&&this.rnd()*100<t.d.esq+(this.N.esqE||0)){ev.push({k:'falla',x:t,da});return;}
     const sube=da===1?0:1,dm=this.calc(x,s,t,ga,{d,sube,cr});const u=ga!=null;if(u){this.cad+=sube;this.maxCad=Math.max(this.maxCad,this.cad);enl=true;if(!cr&&!(this.rnd()*100<(x.m.ref||0))){t.st[ga]=0;t.blq[ga]=1;}ev.push({k:'cadena',x:t,i:ga,n:this.cad,m:this.mult(x,0)});}
     const r=this.herir(t,dm,ev,{cr,da,u,n:this.cad});const ls=(x.m.ls||0)+(s.ls||0);if(ls&&r)this.cura(x,r*ls/100,ev);
     if(u){if(x.m.eg)x.esc+=x.m.eg;if(x.m.eh){const q=this.H.slice().sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];this.cura(q,x.m.eh,ev);}}
     if(s.deja){this.dejar(x,t,mi,ev);if(this.rnd()*100<(x.m.bef||0)&&!s.area)this.dejar(x,this.E[this.E.indexOf(t)+1]||this.E[this.E.indexOf(t)-1],mi,ev);}if(s.sec)this.dejar(x,t,s.sec,ev);
     if(s.para&&t.hp>0){t.acc=Math.max(0,t.acc-1);ev.push({k:'txt',x:t,t:'Detenido',c:'#c79aff'});}
     if(s.contagia){const i=this.E.indexOf(t);[i-1,i+1].forEach(j=>{if(this.E[j])t.st.forEach((v,q)=>{if(v>0)this.dejar(x,this.E[j],q,ev);});});this.dejar(x,t,mi,ev);}
     if(s.mueve&&t.hp>0)this.mover(t,s.mueve,ev);};
   if(s.veces)for(let i=0;i<s.veces;i++){const v=this.E.filter(e=>e.hp>0);if(v.length)golpe(i?v[Math.floor(this.rnd()*v.length)]:t,s.dmg,true);}
   else{for(const q of ts)golpe(q,s.dmg,!s.area);if(s.salta){const i=this.E.indexOf(t);[i-1,i+1].forEach(j=>this.E[j]&&golpe(this.E[j],s.salta,false));}}
   if(!enl&&!s.area&&!s.mueve)this.cad=0;x.bono=0;
   if(enl&&this.cad===3)for(const y of this.H)this.miedo(y,-8,ev);
   if(s.sacr){x.hp=Math.max(1,x.hp-s.sacr);ev.push({k:'dano',x,d:s.sacr,abs:0,mudo:1});}if(s.avanza)this.mover(x,-1,ev);if(s.mieG)for(const y of this.H)this.miedo(y,s.mieG,ev);
  }else{const q=s.yo?x:t;if(s.cura)this.cura(q,s.cura*(1+(x.m.heal||0)/100),ev);if(s.esc){q.esc+=s.esc;ev.push({k:'escudo',x:q,d:s.esc});}if(s.escG)for(const y of this.H){y.esc+=s.escG;ev.push({k:'escudo',x:y,d:s.escG});}
   if(s.mie)this.miedo(q,s.mie,ev);if(s.mieG)for(const y of this.H)this.miedo(y,s.mieG,ev);if(s.evade)x.evade=s.evade;if(s.bono)x.bono=s.bono;if(s.bonoG)for(const y of this.H){y.bonoR=s.bonoG;ev.push({k:'txt',x:y,t:'+'+s.bonoG+' daño',c:'#7dffc0'});}if(s.provoca)x.prov=1;if(s.otra){q.hecho=false;ev.push({k:'txt',x:q,t:'¡Otra vez!',c:'#ffd76a'});}}
  this.limpiar(ev,x);if(x.otra&&this.E.length){x.hecho=false;ev.push({k:'txt',x,t:'¡Otra vez!',c:'#ffd76a'});}
  this.turno='E';return ev;}
 cambiar(x,d){const ev=[];const i=this.F.indexOf(x),j=i+d;if(j<0||j>=this.F.length)return null;this.F[i]=this.F[j];this.F[j]=x;this.fila();x.hecho=true;ev.push({k:'mover',bando:'H'});this.turno='E';return ev;}
 // caídos a los que x tiene atados al lado
 vecinosCaidos(x){const i=this.F.indexOf(x);return[this.F[i-1],this.F[i+1]].filter(y=>y?.caido);}
 soltar(x,y){if(x.hecho||!this.vecinosCaidos(x).includes(y))return null;const ev=[{k:'suelta',x:y}];this.F.splice(this.F.indexOf(y),1);y.h.suelto=true;x.hecho=true;for(const z of this.H)this.miedo(z,MIEDO_SOLTAR,ev);ev.push({k:'mover',bando:'H'});this.turno='E';return ev;}
 pasar(x){const ev=[];x.hecho=true;x.esc+=6;ev.push({k:'escudo',x,d:6});this.miedo(x,-6,ev);this.turno='E';return ev;}
 enemigo(){const ev=[],e=this.orden()[0];this.turno='H';if(!e)return ev;e.acc--;if(!e.acc)e.act=true;const p=this.pos(e),R=this.rnd;
  let op=e.d.at.filter(a=>a.de.includes(p)&&(!a.cura||this.E.some(q=>q.hp<q.max*.6)));if(!op.length)op=[e.d.at[0]];
  let r=R()*op.reduce((a,b)=>a+b.w,0),a=op.find(o=>(r-=o.w)<0)||op[0];
  if(a.cura||a.esc){const q=this.E.slice().sort((x,y)=>x.hp/x.max-y.hp/y.max)[0];ev.push({k:'accion',x:e,s:a,ts:[q]});if(a.cura)this.cura(q,a.cura*e.f,ev);else for(const z of this.E){z.esc+=a.esc;ev.push({k:'escudo',x:z,d:a.esc});}return ev;}
  let v=this.H.filter(h=>a.a.includes(this.pos(h)));if(!v.length)v=[Math.max(...a.a)<=2?this.H[0]:this.H[this.H.length-1]];const pr=this.H.find(h=>h.prov);const ts=a.area?v:[pr||v[Math.floor(R()*v.length)]];ev.push({k:'accion',x:e,s:a,ts});
  for(const t of ts){const eq=Math.min(75,(t.m.dodge||0)+(t.evade||0)+3);if(R()*100<eq){ev.push({k:'falla',x:t});continue;}
   const cr=R()<.06;let d=a.dmg*e.f*(.85+R()*.3)*(e.st[5]>0?.75:1)*(1+(t.m.mal||0)/100)*(cr?1.5:1)-(INFO[t.cls].arm+(t.m.arm||0)+this.eq.ta);this.herir(t,Math.max(1,Math.round(d)),ev,{cr});
   if(cr)this.miedo(t,8,ev);if(a.mie)this.miedo(t,a.mie,ev);if(a.pest&&t.hp>0){t.pest=2;t.pestD=Math.round(a.pest*e.f);ev.push({k:'txt',x:t,t:'Peste',c:'#b6e04a'});}if(a.mueve&&t.hp>0)this.mover(t,a.mueve,ev);if(t.m.th&&!a.t&&e.hp>0)this.herir(e,t.m.th,ev,{mudo:1});}
  this.limpiar(ev);return ev;}
 finRonda(){const ev=[];for(const e of this.E){let d=0;if(e.st[2]>0)d+=8+e.dot[2]+(this.N.san||0);if(e.st[4]>0)d+=11+e.dot[4]+(this.N.fue||0);if(d)this.herir(e,d,ev,{mudo:1,tick:e.st[4]>0?4:2});for(let i=0;i<6;i++)if(e.st[i]>0)e.st[i]--;}
  for(const x of this.H)if(x.pest>0){x.pest--;this.herir(x,x.pestD,ev,{mudo:1,tick:6});}this.limpiar(ev);if(!this.fin){if(this.ronda>=9)for(const x of this.H)this.miedo(x,8,ev);this.nuevaRonda(ev);}this.turno='H';return ev;}
}
// PARTIDA
function nuevaPartida(eq,rnd=Math.random){return{v:2,sueltos:[],her:eq.map(([c,i])=>nuevoHeroe(c,i)),rel:[],duos:[],zona:0,capa:-1,nodo:0,mapa:ZONAS.map((_,z)=>genMapa(z,rnd)),muertes:0,comb:0,maxCad:0};}
const mezcla=(a,rnd=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
// MAPA: capas de nodos. t=tipo, l=carril, s=salidas, o=oculto hasta estar al lado, m=misterio hasta entrar, r=revelado, v=visitado
// ---------- mapa: tres rutas que casi no se tocan ----------
// Cada ruta tiene su carácter y se ve desde el principio. Solo hay un punto por zona para cambiar a la de al lado.
const RUTAS={
 bosque:[{n:'Senda del aserradero',l:['taberna','combate','pozo']},{n:'Camino de los carros',l:['taberna','combate','elite']},{n:'Vereda del río',l:['suceso','combate','taberna']},
  {n:'Claro de los ahorcados',l:['taberna','elite','pozo']},{n:'Paso del vado',l:['pozo','combate','taberna']},{n:'Huerto de lápidas',l:['cofre','combate','taberna']},{n:'Atajo del leñador',l:['combate','taberna','combate']},{n:'Hondonada',l:['taberna','combate','suceso']}],
 resto:[{n:'Senda de sangre',ev:['cofre','pozo'],el:2},{n:'Camino real',ev:['taberna','pozo','suceso'],el:1},{n:'Vereda de los perdidos',ev:['suceso','pozo','cofre'],el:1}]};
const LARGO=6,PELEA=t=>t==='combate'||t==='elite'||t==='jefe';
// reparte los lugares de una ruta: empieza peleando y nunca hay dos paradas seguidas sin un combate en medio
function trazaRuta(q,rnd){if(q.l)return q.l.slice();while(true){const L=Array(LARGO).fill('combate'),H=mezcla([1,2,3,4,5],rnd);const ev=[];for(const h of H)if(ev.length<q.ev.length&&!ev.includes(h-1)&&!ev.includes(h+1))ev.push(h);if(ev.length<q.ev.length)continue;mezcla(q.ev,rnd).forEach((t,k)=>L[ev[k]]=t);const C=mezcla([1,2,3,4,5].filter(h=>L[h]==='combate'),rnd);if(C.length<q.el)continue;for(let k=0;k<q.el;k++)L[C[k]]='elite';return L;}}
// todos los caminos posibles, de principio a fin
const caminos=M=>{const R=[],va=(c,i,p)=>{const q=[...p,M[c][i].t];if(c===M.length-1)R.push(q);else for(const j of M[c][i].s)va(c+1,j,q);};M[0].forEach((_,i)=>va(0,i,[]));return R;};
// lo que ha de cumplir CUALQUIER camino
function vale(M,z){return caminos(M).every(p=>{const n=t=>p.filter(q=>q===t).length;if(!PELEA(p[0]))return false;for(let i=1;i<p.length;i++)if(!PELEA(p[i])&&!PELEA(p[i-1]))return false;return z?n('elite')>=1&&n('elite')<=2&&n('pozo')>=1:n('taberna')>=1;});}
function genMapa(z,rnd=Math.random){while(true){const R=mezcla(z?RUTAS.resto:RUTAS.bosque,rnd).slice(0,3),T=R.map(q=>trazaRuta(q,rnd)),M=[],n0=(t,l,k=1)=>({t,l,s:[],jx:(rnd()-.5)*36*k,jy:(rnd()-.5)*36*k,m:0,o:0});
  if(!z)M.push([n0('combate',1)]);const b=M.length,N=T[0].length;for(let c=0;c<N;c++)M.push(T.map((L,i)=>n0(L[c],i)));M[b].forEach((n,i)=>n.ruta=R[i].n);M.push([n0('jefe',1,0)]);if(z<2)M.push([n0('campamento',1)]);
  M.forEach((L,c)=>{if(c<M.length-1)L.forEach((n,i)=>{const k=M[c+1].length;n.s=L.length===1?M[c+1].map((_,j)=>j):k===1?[0]:[i];});});
  // el cruce: en un único punto se puede pasar a la ruta de al lado, y solo si ese camino nuevo también cumple las reglas
  const x=b+(z?1+Math.floor(rnd()*3):Math.floor(rnd()*2));let k=0;for(const[i,j]of mezcla([[0,1],[2,1],[1,0],[1,2]],rnd)){if(k>=3)break;const n=M[x][i];n.s.push(j);if(vale(M,z)){n.s.sort();n.x=1;k++;}else n.s.pop();}
  if(k<2||!vale(M,z))continue;
  M.slice(b,b+N).flat().forEach(n=>{if(n.t==='suceso')n.m=1;else if(n.t==='combate'&&!n.ruta&&rnd()<.2)n.o=1;});return M;}}
const ultima=r=>r.mapa[r.zona].length-1;
const salidas=r=>{const M=r.mapa[r.zona];return r.capa<0?M[0].map((_,i)=>i):r.capa>=ultima(r)?[]:M[r.capa][r.nodo].s;};
const seVe=n=>n.v||!n.m&&(!n.o||n.r);
function revela(r){const L=[];if(r.capa<ultima(r))for(const i of salidas(r)){const n=r.mapa[r.zona][r.capa+1][i];if(!n.r){n.r=1;if(n.o&&!n.m)L.push(n);}}return L;}
function encuentro(r,tipo,rnd=Math.random){const z=ZONAS[r.zona],n=enPie(r).length,l=tipo==='jefe'?z.jefes||[z.jefe]:tipo==='elite'?z.elite:r.capa<=1?z.facil:z.norm;const e=l[Math.floor(rnd()*l.length)],q=n>=4?e:tipo==='jefe'?e.slice(0,2):e.slice(0,Math.max(2,n)),p=tipo==='combate'&&r.capa>=0&&r.mapa[r.zona][r.capa][r.nodo]?.p;return p?[...q.slice(0,Math.max(1,q.length-1)),creaPerdido(p)]:q;}
// el perdido lucha como un enemigo más, desde atrás
function creaPerdido(cls){const k='perdido_'+cls;if(!ENEMIGOS[k])ENEMIGOS[k]={n:INFO[cls].n+' perdido',perdido:cls,hp:84,arm:INFO[cls].arm,esq:5,at:[{n:'Golpe sin mirar',dmg:13,de:[1,2,3,4],a:[1,2,3],w:3},{n:'Tirón de la cuerda',dmg:7,de:[1,2,3,4],a:[2,3,4],mueve:-1,mie:6,w:1}]};return k;}
// fuerza de los enemigos: la zona, las señales del bosque y las campanadas de más
const fuerza=r=>ZONAS[r.zona].f*(r.zona?1:1-SENAL*(r.rastro||0))*(1+CAMPANADA*(r.camp||0)),SENAL=.11,CAMPANADA=.07;
const opcC=(r,tipo)=>({rel:r.rel,duos:duosDe(r),f:fuerza(r),dif:dureza(r,tipo),vin:r.vin||{},noche:r.zona?'clara':r.noche||'clara'});
const dureza=(r,tipo)=>{const n=enPie(r).length,jf=tipo==='jefe';return n>=4?(jf?1:1.12):n===3?(jf?.85:.8):n===2?(jf?.62:.66):jf?.4:.5;};
// TABERNA
function reparte(h,total,rnd=Math.random){h.nodos=[0,0,0];h.nodos[h.rama]=Math.min(4,Math.max(1,total));const q=total-4;if(q>0){const o=[0,1,2].filter(i=>i!==h.rama);h.nodos[o[Math.floor(rnd()*2)]]=Math.min(4,q);}return h;}
const nivel=h=>h.nodos.reduce((a,b)=>a+b,0);
function candidatos(r,rnd=Math.random,n=3){const t=Math.max(1,Math.round(r.her.reduce((a,h)=>a+nivel(h),0)/r.her.length));const lib=CLASES.filter(c=>!r.her.some(h=>h.cls===c)),no=lib.filter(c=>!(r.sueltos||[]).some(s=>s.cls===c)&&!(r.perd||[]).some(s=>s.cls===c));return mezcla(no.length?no:lib,rnd).slice(0,n).map(c=>{const h=reparte(nuevoHeroe(c,Math.floor(rnd()*3)),t,rnd);recalc(h,r.rel);h.hp=h.max;return h;});}
const ordena=r=>r.her.sort((a,b)=>INFO[a.cls].ord-INFO[b.cls].ord);
const limpiaDuos=r=>{r.duos=r.duos.filter(d=>{const q=DUOS.find(x=>x[2]===d);return r.her.some(h=>h.cls===q[0])&&r.her.some(h=>h.cls===q[1]);});};
const enPie=r=>r.her.filter(h=>!h.caido);
function reanima(r,h,sitio){const[f,c,m]=REANIMA[sitio];todos(r,c,m);h.caido=0;h.hp=Math.max(1,Math.round(h.max*f));}
// soltar a un caído es para siempre: se apunta quién era y dónde se quedó
function sueltaH(r,h,mie=MIEDO_SOLTAR){r.her=r.her.filter(x=>x!==h);(r.sueltos=r.sueltos||[]).push({cls:h.cls,rama:h.rama,nodos:h.nodos.slice(),cic:h.cic||0,zona:r.zona});for(const x of enPie(r))x.miedo=Math.min(95,x.miedo+mie);limpiaDuos(r);}
function recluta(r,h,fuera){if(fuera?.caido)sueltaH(r,fuera);else if(fuera)r.her=r.her.filter(x=>x!==fuera);r.her.push(h);ordena(r);limpiaDuos(r);}
function reentrena(r,h,cls,rama,rnd=Math.random){const p=h.hp/h.max,t=nivel(h);h.cls=cls;h.rama=rama;h.max=0;reparte(h,t,rnd);recalc(h,r.rel);h.hp=Math.max(1,Math.round(h.max*p));ordena(r);limpiaDuos(r);}
const todos=(r,cura,mie)=>enPie(r).forEach(h=>{h.hp=Math.max(1,Math.min(h.max,h.hp+Math.round(cura<1&&cura>-1?h.max*cura:cura)));h.miedo=Math.max(0,Math.min(95,h.miedo+mie));});
function ofertas(r,rnd=Math.random,n=3){const L=[];for(const h of enPie(r)){const ram=h.nodos.filter(v=>v>0).length;ARBOL[h.cls].forEach((b,i)=>{const k=h.nodos[i];if(k>=4||(!k&&ram>=2))return;L.push({t:'nodo',h:h.id,r:i,k,w:i===h.rama?5:k?2.5:1});});}
 for(const d of DUOS){const a=r.her.find(h=>h.cls===d[0]),b=r.her.find(h=>h.cls===d[1]);if(a&&b&&!duosDe(r).includes(d)&&Math.max(...a.nodos)>=2&&Math.max(...b.nodos)>=2)L.push({t:'duo',d:d[2],w:6});}
 const out=[];while(out.length<n&&L.length){let t=rnd()*L.reduce((a,b)=>a+b.w,0),i=L.findIndex(o=>(t-=o.w)<0);if(i<0)i=0;const o=L.splice(i,1)[0];if(out.some(q=>q.t==='nodo'&&q.h===o.h)&&L.some(q=>!out.some(z=>z.h===q.h)))continue;out.push(o);}return out;}
function aplicar(r,o){if(o.t==='duo')r.duos.push(o.d);else{const h=r.her.find(x=>x.id===o.h);h.nodos[o.r]++;}r.her.forEach(h=>recalc(h,r.rel));}
function darReliquia(r,rnd=Math.random){const l=RELIQUIAS.filter(x=>!r.rel.includes(x.id));if(!l.length)return null;const q=l[Math.floor(rnd()*l.length)];r.rel.push(q.id);r.her.forEach(h=>recalc(h,r.rel));return q;}
function trasCombate(r){r.jun=r.jun||{};for(const[i,h]of r.her.entries())for(const q of r.her.slice(i+1))if(!h.suelto&&!q.suelto){const k=par(h.cls,q.cls);r.jun[k]=(r.jun[k]||0)+1;}for(const h of r.her.filter(h=>h.suelto)){if(!h.caido)r.muertes++;delete h.suelto;sueltaH(r,h,0);}if(r.her.length&&r.her.every(h=>h.hp<=0)){const h=r.her.find(h=>!h.caido)||r.her[0];h.caido=0;h.hp=1;}   // ganan, pero no queda nadie en pie: uno se levanta
 for(const h of r.her)if(h.hp<=0){if(!h.caido){h.caido=1;h.cic=(h.cic||0)+8;recalc(h,r.rel);h.hp=0;h.miedo=Math.min(80,h.miedo+10);r.muertes++;}}else{h.hp=Math.min(h.max,h.hp+Math.round(h.max*.12));}}
const duosDe=r=>DUOS.filter(d=>r.duos.includes(d[2])||nivelV(r.vin,d[0],d[1])>=2&&r.her.some(h=>h.cls===d[0])&&r.her.some(h=>h.cls===d[1]));
if(typeof module!=='undefined')module.exports={recalc,VINCULO,par,nivelV,fuerza,opcC,creaPerdido,ultima,caminos,vale,PELEA,REANIMA,enPie,reanima,sueltaH,PESO,genMapa,salidas,seVe,revela,dureza,candidatos,recluta,reentrena,nivel,todos,Combate,nuevaPartida,encuentro,ofertas,aplicar,darReliquia,trasCombate,duosDe,habilidades,nuevoHeroe,mezcla};
