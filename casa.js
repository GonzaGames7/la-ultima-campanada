// LA CASA: lo que queda entre expediciones. Vínculos, perdidos, señales del bosque y casas encendidas. Solo reglas.
if(typeof require!=='undefined'&&typeof window==='undefined')Object.assign(globalThis,require('./datos.js'),require('./motor.js'));
const CASA0=()=>({v:1,vin:{},jefes:[0,0,0],sal:0,rastro:0,perd:[],camp:0,campMax:0,vueltas:0});
const CASAS=[
 {n:'La casa del guardabosques',d:'Al salir, eliges una de dos reliquias.'},
 {n:'La garita de la guardia',d:'Salís tres desde casa, en vez de dos.'},
 {n:'El campanario',d:'Podéis salir con una campanada más: enemigos más duros.'}];
const RASTRO_MAX=2,PERD_MAX=2,JUNTOS=2;   // señales, perdidos a la vez, combates juntos para que cuente
const topeSalida=c=>c.jefes[1]?3:2;
const libres=c=>CLASES.filter(k=>!c.perd.some(p=>p.cls===k));
// prepara una expedición: la partida se lleva copia de lo que hay en casa
function sale(c,eq,{rel,camp=0}={},rnd=Math.random){const r=nuevaPartida(eq,rnd);r.vin={...c.vin};r.rastro=c.rastro;r.camp=camp;r.perd=c.perd.map(p=>({...p}));r.jef=0;r.jun={};r.noche=c.sal?mezcla(Object.keys(NOCHES),rnd)[0]:'clara';if(rel){r.rel.push(rel);r.her.forEach(h=>{recalc(h,r.rel);h.hp=h.max;});}
 marcaPerdidos(r,rnd);if(r.noche==='niebla')r.mapa[0].forEach((L,k)=>L.forEach(n=>{if(n.t!=='jefe'&&n.t!=='campamento'&&k)n.o=1;}));c.sal++;return r;}
// cada perdido espera en un combate de la zona donde se quedó; siempre a la vista
function marcaPerdidos(r,rnd=Math.random){for(const p of r.perd){const M=r.mapa[p.zona],L=[];M.forEach((Q,k)=>k&&Q.forEach(n=>{if(n.t==='combate'&&!n.p&&!n.ruta)L.push(n);}));if(!L.length)M.forEach((Q,k)=>k&&Q.forEach(n=>{if(n.t==='combate'&&!n.p)L.push(n);}));if(L.length){const n=L[Math.floor(rnd()*L.length)];n.p=p.cls;n.o=0;n.m=0;}}}
// hasta dónde puede crecer un vínculo en esta salida: depende de los jefes vencidos en ella
const topeVin=r=>Math.min(3,1+(r.jef||0));
const parejas=L=>L.flatMap((a,i)=>L.slice(i+1).map(b=>[a,b]));
const subirian=(c,r)=>parejas(r.her.map(h=>h.cls)).filter(([a,b])=>(r.jun?.[par(a,b)]||0)>=JUNTOS&&nivelV(c.vin,a,b)<topeVin(r));
function pierde(c,cls,zona,rama){if(c.perd.some(p=>p.cls===cls))return null;c.perd.push({cls,zona,rama});return c.perd.length>PERD_MAX?c.perd.shift():null;}
// fin de una expedición: 'gana', 'casa' (se vuelven) o 'muere'. Devuelve qué ha cambiado
function llega(c,r,modo,rnd=Math.random){const T={modo,sube:[],baja:[],perd:[],solos:[],luces:[]},jef=r.jef||0,eq=r.her.map(h=>h.cls);
 for(let z=0;z<jef;z++){if(!c.jefes[z])T.luces.push(z);c.jefes[z]++;}
 if(modo==='muere'){for(const[a,b]of parejas(eq)){const k=par(a,b);if(c.vin[k]>0){c.vin[k]--;T.baja.push([a,b,c.vin[k]]);}}const h=r.her[Math.floor(rnd()*r.her.length)];if(h){T.perd.push(h.cls);const s=pierde(c,h.cls,r.zona,h.rama);if(s)T.solos.push(s.cls);}}
 else{for(const[a,b]of subirian(c,r)){const k=par(a,b);c.vin[k]=(c.vin[k]||0)+1;T.sube.push([a,b,c.vin[k]]);}c.vueltas++;}
 for(const s of r.sueltos||[]){if(eq.includes(s.cls)||c.perd.some(p=>p.cls===s.cls))continue;T.perd.push(s.cls);const q=pierde(c,s.cls,s.zona,s.rama);if(q)T.solos.push(q.cls);}
 // señales: cada salida que no pasa del bosque marca el camino para la siguiente
 const a=c.rastro;c.rastro=jef?Math.max(0,a-1):modo==='muere'||r.comb>=2?Math.min(RASTRO_MAX,a+1):a;T.rastro=[a,c.rastro];
 if(modo==='gana'&&(r.camp||0)>=c.campMax&&c.campMax<5)c.campMax++;c.ult=modo;return T;}
// un perdido vuelve en sí (ok) o cae sin reconoceros: también vuelve a casa, pero ha olvidado a todos
function resuelvePerdido(c,r,cls,ok){c.perd=c.perd.filter(p=>p.cls!==cls);r.perd=(r.perd||[]).filter(p=>p.cls!==cls);r.sueltos=(r.sueltos||[]).filter(s=>s.cls!==cls);if(!ok)for(const o of[c.vin,r.vin||{}])for(const k in o)if(k.split('+').includes(cls))delete o[k];}
if(typeof module!=='undefined')module.exports={CASA0,CASAS,topeSalida,libres,sale,marcaPerdidos,topeVin,parejas,subirian,llega,resuelvePerdido,RASTRO_MAX,JUNTOS};
