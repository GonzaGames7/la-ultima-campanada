// DATOS: clases, habilidades, árboles, enemigos, y reliquias. Los sucesos están en historia.js. Todo lo que se equilibra está aquí.
const CLASES=['clerigo','guerrero','picaro','barbaro','mago','brujo'];
const ESTADOS=[
 {n:'Marcado',c:'#ffd76a',d:'No puede esquivar.'},
 {n:'Derribado',c:'#c9a27a',d:'Actúa el último de la ronda y recibe 3 más de daño por golpe.'},
 {n:'Sangrado',c:'#e0333f',d:'Pierde 8 de vida al acabar la ronda.'},
 {n:'Armadura rota',c:'#9fb4cc',d:'Pierde 4 de armadura.'},
 {n:'Ardiendo',c:'#ff8a2e',d:'Pierde 11 de vida al acabar la ronda.'},
 {n:'Maldito',c:'#b06bff',d:'Hace un 25 % menos de daño.'}];
// a = ataque {dmg, de:puestos, a:puestos, deja, gasta, area, mueve(+aleja/-acerca)}
const F12=[1,2],F13=[1,2,3],F23=[2,3],F24=[2,3,4],F34=[3,4],F14=[1,2,3,4];
const INFO={
 clerigo:{n:'Clérigo',hp:84,arm:2,ord:4,w:-1,frase:'Señala al enemigo y sostiene al grupo.',hab:[
  {id:'cl1',n:'Señalar',t:'magia',de:F14,a:F13,dmg:14,deja:1,gasta:1},
  {id:'cl2',n:'Golpe de fe',t:'golpe',de:F14,a:F12,dmg:22,gasta:1},
  {id:'cl3',n:'Plegaria',t:'magia',de:F24,ali:1,cura:22,mie:-6,cd:1}]},
 guerrero:{n:'Guerrero',hp:102,arm:4,ord:1,w:-1,frase:'Aguanta delante y tumba al que se acerca.',hab:[
  {id:'gu1',n:'Embate',t:'golpe',de:F12,a:F12,dmg:14,deja:1,gasta:1},
  {id:'gu2',n:'Tajo',t:'golpe',de:F13,a:F12,dmg:22,gasta:1},
  {id:'gu3',n:'Gancho',t:'golpe',de:F13,a:F34,dmg:9,mueve:-2}]},
 picaro:{n:'Pícaro',hp:94,arm:3,ord:3,w:1,frase:'Llega a cualquiera y lo desangra.',hab:[
  {id:'pi1',n:'Corte sucio',t:'golpe',de:F13,a:F14,dmg:14,deja:1,gasta:1},
  {id:'pi2',n:'Puñalada',t:'golpe',de:F13,a:F13,dmg:20,gasta:1,crit:15},
  {id:'pi3',n:'Esfumarse',t:'magia',de:F14,yo:1,evade:60,bono:12,cd:1}]},
 barbaro:{n:'Bárbaro',hp:101,arm:2,ord:2,w:0,frase:'Rompe armaduras y se crece con la sangre.',hab:[
  {id:'ba1',n:'Quebrantar',t:'golpe',de:F12,a:F13,dmg:14,deja:1,gasta:1},
  {id:'ba2',n:'Barrido',t:'golpe',de:F12,a:F12,dmg:15,area:1},
  {id:'ba3',n:'Golpe salvaje',t:'golpe',de:F13,a:F13,dmg:25,gasta:1,sacr:5}]},
 mago:{n:'Mago',hp:92,arm:2,ord:6,w:2,frase:'Castiga la retaguardia con fuego.',hab:[
  {id:'ma1',n:'Ascua',t:'tiro',de:F14,a:F24,dmg:14,deja:1,gasta:1},
  {id:'ma2',n:'Descarga arcana',t:'tiro',de:F24,a:F24,dmg:23,gasta:1},
  {id:'ma3',n:'Onda de fuerza',t:'magia',de:F14,a:F12,dmg:9,mueve:2}]},
 brujo:{n:'Brujo',hp:94,arm:2,ord:5,w:1,frase:'Maldice, drena y arrastra desde las sombras.',hab:[
  {id:'br1',n:'Maleficio',t:'tiro',de:F14,a:F24,dmg:14,deja:1,gasta:1},
  {id:'br2',n:'Drenar',t:'magia',de:F24,a:F14,dmg:17,gasta:1,ls:50},
  {id:'br3',n:'Garra del vacío',t:'magia',de:F24,a:F34,dmg:9,mueve:-2}]}
};
// Árboles: 3 ramas por clase; nodo 1 = habilidad, 2 y 3 = pasivas, 4 = maestría (cambia el aspecto)
const ARBOL={
 clerigo:[
  {n:'Luminaria',rol:'Apoyo',h:{id:'cl4',n:'Amanecer',t:'magia',de:F24,a:F14,dmg:7,area:1,deja:1,mieG:-6,cd:1},p:[['Luz persistente','Tus estados duran una ronda más.',{dur:1}],['Calma','Tus curaciones suben un 30 %.',{heal:30}],['Alba eterna','Al aprovechar un estado, curas 8 al aliado más herido.',{eh:8}]]},
  {n:'Inquisidor',rol:'Ataque',h:{id:'cl5',n:'Juicio',t:'golpe',de:F13,a:F12,dmg:36,gasta:1,cd:1},p:[['Celo','+4 de daño.',{dmg:4}],['Fe de hierro','+24 de vida y +3 de armadura.',{hp:24,arm:3}],['Veredicto','+10 de daño a enemigos por debajo del 40 % de vida.',{exe:10}]]},
  {n:'Custodio',rol:'Protección',h:{id:'cl6',n:'Manto sagrado',t:'magia',de:F14,ali:1,esc:16,mie:-12,cd:1},p:[['Vigilia','El grupo empieza cada combate con 6 de escudo.',{tg:6}],['Serenidad','El grupo recibe un 25 % menos de miedo.',{tf:25}],['Égida','+1 de armadura para todo el grupo.',{ta:1}]]}],
 guerrero:[
  {n:'Baluarte',rol:'Protección',h:{id:'gu4',n:'Muro de acero',t:'magia',de:F12,yo:1,esc:18,provoca:1,cd:1},p:[['Placas dobles','+3 de armadura.',{arm:3}],['Púas','Quien te golpea recibe 7 de daño.',{th:7}],['Inamovible','Ganas 7 de escudo cada ronda y no pueden moverte.',{gr:7,inm:1}]]},
  {n:'Duelista',rol:'Ataque',h:{id:'gu5',n:'Estocada a fondo',t:'golpe',de:F24,a:F13,dmg:31,gasta:1,avanza:1},p:[['Filo','+7 de daño.',{dmg:7}],['Oportunista','+7 de daño a enemigos que aún no han actuado.',{ini:7}],['Danza de acero','Si matas, vuelves a actuar (1 vez por ronda).',{kx:1}]]},
  {n:'Comandante',rol:'Apoyo',h:{id:'gu6',n:'¡A la carga!',t:'magia',de:F14,ali:1,otra:1,cd:1},p:[['Disciplina','+3 de daño para todo el grupo.',{td:3}],['Moral','Cuando matas, el grupo pierde 8 de miedo.',{kf:8}],['Orden perfecto','Tus nudos suman un 10 % más a la cordada.',{ch:.1}]]}],
 picaro:[
  {n:'Asesino',rol:'Ataque',h:{id:'pi4',n:'Ejecución',t:'golpe',de:F13,a:F14,dmg:22,gasta:1,ejec:1},p:[['Manos rápidas','+10 % de crítico.',{crit:10}],['Punto débil','Aprovechar un estado hace 6 más.',{exp:6}],['Sin testigos','Si matas, vuelves a actuar (1 vez por ronda).',{kx:1}]]},
  {n:'Envenenador',rol:'Desgaste',h:{id:'pi5',n:'Nube tóxica',t:'tiro',de:F24,a:F23,dmg:11,area:1,deja:1,cd:1},p:[['Toxina','Tu Sangrado hace 6 más por ronda.',{dot:6}],['Dosis larga','Tus estados duran una ronda más.',{dur:1}],['Pandemia','50 % de contagiar tu estado al vecino.',{bef:50}]]},
  {n:'Trampero',rol:'Control',h:{id:'pi6',n:'Cepo',t:'tiro',de:F24,a:F24,dmg:10,deja:1,sec:1,mueve:-1,cd:1},p:[['Emboscada','+7 de daño a enemigos que aún no han actuado.',{ini:7}],['Escurridizo','+15 % de esquiva.',{dodge:15}],['Red de cepos','35 % de no gastar el estado que aprovechas.',{ref:35}]]}],
 barbaro:[
  {n:'Muralla',rol:'Protección',h:{id:'ba4',n:'Escudo vivo',t:'magia',de:F12,yo:1,escG:9,esc:6,cd:1},p:[['Piel curtida','+22 de vida.',{hp:22}],['Contragolpe','Quien te golpea recibe 7 de daño.',{th:7}],['Montaña','Ganas 7 de escudo cada ronda y no pueden moverte.',{gr:7,inm:1}]]},
  {n:'Carnicero',rol:'Ataque',h:{id:'ba5',n:'Partir en dos',t:'golpe',de:F12,a:F12,dmg:35,gasta:1,cd:2},p:[['Sed de sangre','Recuperas el 20 % del daño que haces.',{ls:20}],['Brutalidad','Aprovechar un estado hace 6 más.',{exp:6}],['Matanza','+12 de daño a enemigos por debajo del 40 % de vida.',{exe:12}]]},
  {n:'Tótem',rol:'Apoyo',h:{id:'ba6',n:'Rugido ancestral',t:'magia',de:F14,yo:1,bonoG:5,mieG:-8,cd:2},p:[['Espíritu del oso','El grupo empieza cada combate con 6 de escudo.',{tg:6}],['Tambores','+2 de daño para todo el grupo.',{td:2}],['Voz de los antiguos','Al aprovechar un estado, curas 8 al aliado más herido.',{eh:8}]]}],
 mago:[
  {n:'Piromante',rol:'Ataque',h:{id:'ma4',n:'Lluvia de brasas',t:'magia',de:F34,a:F14,dmg:7,area:1,deja:1,cd:2},p:[['Combustión','Tu Ardiendo hace 5 más por ronda.',{dot:5}],['Avivar','+4 de daño.',{dmg:4}],['Incendio','50 % de contagiar tu estado al vecino.',{bef:50}]]},
  {n:'Tempestario',rol:'Cordada',h:{id:'ma5',n:'Rayo en cadena',t:'tiro',de:F24,a:F14,dmg:26,gasta:1,salta:15,cd:1},p:[['Conductor','+4 de daño, y tus nudos suman un 10 % más.',{ch:.1,dmg:4}],['Sobrecarga','+10 % de crítico.',{crit:10}],['Ojo de la tormenta','35 % de no gastar el estado que aprovechas.',{ref:35}]]},
  {n:'Rúnico',rol:'Control',h:{id:'ma6',n:'Runa de tiempo',t:'magia',de:F24,a:F14,dmg:21,para:1,cd:2},p:[['Barrera','Ganas 14 de escudo al aprovechar un estado.',{eg:14}],['Runa doble','Tus estados duran una ronda más.',{dur:1}],['Sello del vacío','Aprovechar un estado hace 9 más.',{exp:9}]]}],
 brujo:[
  {n:'Pactista',rol:'Ataque',h:{id:'br4',n:'Pacto de sangre',t:'tiro',de:F24,a:F14,dmg:30,gasta:1,sacr:5,cd:1},p:[['Poder prohibido','+4 de daño.',{dmg:4}],['Vampirismo','Recuperas el 20 % del daño que haces.',{ls:20}],['Trato cumplido','Aprovechar un estado hace 9 más.',{exp:9}]]},
  {n:'Invocador',rol:'Apoyo',h:{id:'br5',n:'Espíritus',t:'magia',de:F24,a:F14,dmg:8,veces:3,cd:1},p:[['Guardianes','Ganas 8 de escudo al aprovechar un estado.',{eg:8}],['Coro fúnebre','+2 de daño para todo el grupo.',{td:2}],['Cosecha','Al aprovechar un estado, curas 8 al aliado más herido.',{eh:8}]]},
  {n:'Señor de plagas',rol:'Desgaste',h:{id:'br6',n:'Contagio',t:'magia',de:F24,a:F14,dmg:24,contagia:1,cd:1},p:[['Podredumbre','80 % de contagiar tu estado al vecino.',{bef:80}],['Larga agonía','Tus estados duran una ronda más.',{dur:1}],['Enjambre','35 % de no gastar el estado que aprovechas.',{ref:35}]]}]
};
// Parejas que la rueda no conecta: el dúo hace que se aprovechen entre sí
const DUOS=[['clerigo','barbaro','Furia bendita'],['guerrero','mago','Acero candente'],['picaro','brujo','Sombra gemela']];
const ENEMIGOS={
 apestado:{n:'Apestado',hp:68,arm:3,esq:5,at:[{n:'Zarpazo',dmg:17,de:F13,a:F12,w:3},{n:'Vómito',dmg:8,de:F14,a:F14,pest:5,w:2}]},
 rata:{n:'Rata de fosa',hp:52,arm:1,esq:14,at:[{n:'Mordisco',dmg:15,de:F14,a:F13,w:3},{n:'Roer',dmg:8,de:F14,a:F14,pest:4,w:1}]},
 bruja:{n:'Bruja del pantano',hp:58,arm:1,esq:10,at:[{n:'Mal de ojo',dmg:9,de:F14,a:F14,mie:14,w:3,t:'tiro'},{n:'Ungüento',cura:18,de:F24,w:2,t:'magia'},{n:'Zarza',dmg:9,de:F14,a:F34,mueve:-2,w:1,t:'magia'}]},
 ahogado:{n:'Ahogado',hp:72,arm:2,esq:3,at:[{n:'Abrazo frío',dmg:13,de:F13,a:F12,mie:7,w:3},{n:'Arrastrar al fondo',dmg:8,de:F14,a:F34,mueve:-1,w:2},{n:'Agua negra',dmg:7,de:F14,a:F14,pest:4,w:1}]},
 lenador:{n:'Leñador dormido',hp:78,arm:3,esq:2,at:[{n:'Hachazo a ciegas',dmg:19,de:F12,a:F12,w:3},{n:'Lanzar la cuña',dmg:10,de:F24,a:F24,w:3,t:'tiro'},{n:'Cerrar filas',esc:8,de:F14,w:1}]},
 bruto:{n:'Bruto hinchado',hp:122,arm:4,esq:0,at:[{n:'Machetazo',dmg:22,de:F12,a:F12,w:3},{n:'Empellón',dmg:13,de:F14,a:F12,mueve:1,w:2}]},
 ballestero:{n:'Arquero óseo',hp:60,arm:2,esq:12,at:[{n:'Flecha',dmg:18,de:F24,a:F24,w:3,t:'tiro'},{n:'Culatazo',dmg:9,de:[1],a:F12,w:3}]},
 sectario:{n:'Acólito de cera',hp:64,arm:2,esq:8,at:[{n:'Letanía',dmg:6,de:F14,a:F14,area:1,mie:7,w:2,t:'magia'},{n:'Cera hirviendo',dmg:14,de:F14,a:F14,w:3,t:'tiro'},{n:'Bendición podrida',esc:12,de:F14,w:1,t:'magia'}]},
 hueco:{n:'Caballero hueco',hp:94,arm:7,esq:4,at:[{n:'Mandoble frío',dmg:20,de:F12,a:F12,w:3},{n:'Carga',dmg:15,de:F14,a:F13,mueve:1,w:2}]},
 talador:{n:'El Talador',jefe:1,hp:270,arm:5,esq:0,acc:2,at:[{n:'Tala',dmg:24,de:F14,a:F12,w:3},{n:'Molino de hacha',dmg:12,de:F14,a:F13,area:1,w:2},{n:'Rugido del bosque',dmg:4,de:F14,a:F14,area:1,mie:12,w:1,t:'magia'}]},
 rey:{n:'El Rey Hueco',jefe:1,hp:205,arm:8,esq:0,acc:2,at:[{n:'Decapitar',dmg:23,de:F14,a:F13,w:3},{n:'Onda gélida',dmg:14,de:F14,a:F14,area:1,w:2,t:'magia'},{n:'Arrodillaos',dmg:10,de:F14,a:F34,mueve:-3,mie:16,w:2,t:'magia'}]},
 obispo:{n:'El Obispo Podrido',jefe:1,hp:275,arm:6,esq:0,acc:3,at:[{n:'Campanada',dmg:12,de:F14,a:F14,area:1,mie:10,w:2,t:'magia'},{n:'Aliento de peste',dmg:12,de:F14,a:F14,pest:7,w:3,t:'tiro'},{n:'Aplastar',dmg:21,de:F14,a:F12,w:3},{n:'Misa negra',cura:26,de:F14,w:1,t:'magia'}]}
};
const ZONAS=[
 {n:'El Bosque de los Ahogados',id:'bosque',f:1.14,
  facil:[['apestado','rata','rata'],['apestado','apestado','bruja'],['rata','apestado','rata'],['ahogado','rata','rata'],['lenador','apestado','bruja'],['ahogado','apestado','rata']],
  norm:[['apestado','rata','rata','bruja'],['apestado','apestado','rata','bruja'],['rata','rata','apestado','rata'],['ahogado','ahogado','rata','bruja'],['lenador','apestado','rata','rata'],['lenador','ahogado','bruja','rata'],['ahogado','apestado','apestado','rata']],
  elite:[['bruto','rata','bruja'],['bruto','apestado','apestado'],['lenador','lenador','bruja'],['bruto','ahogado','rata']],
  jefe:['rata','talador','rata'],jefes:[['rata','talador','rata'],['apestado','talador','rata'],['lenador','talador','rata'],['ahogado','talador','rata']]},
 {n:'La Cripta de los Reyes',id:'cripta',f:1.34,facil:[['hueco','apestado','ballestero'],['apestado','apestado','ballestero','sectario']],norm:[['hueco','apestado','ballestero','ballestero'],['hueco','rata','sectario','ballestero'],['apestado','hueco','sectario','bruja']],elite:[['hueco','hueco','sectario','ballestero'],['bruto','hueco','ballestero','bruja']],jefe:['hueco','rey','ballestero']},
 {n:'La Catedral de la Peste',id:'catedral',f:1.68,facil:[['bruto','sectario','sectario'],['hueco','sectario','ballestero','sectario']],norm:[['bruto','hueco','sectario','bruja'],['hueco','bruto','ballestero','sectario'],['bruto','apestado','sectario','sectario']],elite:[['bruto','bruto','hueco','sectario'],['hueco','hueco','bruja','bruja']],jefe:['sectario','obispo','sectario']}
];
// La noche de cada expedición cambia las reglas del bosque. m = lo que toca el motor
const NOCHES={
 clara:{n:'Noche clara',d:'Se ve todo. Nada raro.',m:{}},
 niebla:{n:'Niebla',d:'No se ve qué hay más allá del siguiente paso. Todos esquivan más: vosotros un 10 %, ellos un 4 %.',m:{esqH:10,esqE:4}},
 roja:{n:'Luna roja',d:'Vuestros críticos suben un 15 %. Ellos pegan un 6 % más.',m:{crit:15,dan:1.06}},
 lluvia:{n:'Lluvia',d:'El Sangrado hace 4 más por ronda. Ardiendo, 4 menos.',m:{san:4,fue:-4}},
 campana:{n:'La campana cerca',d:'El miedo sube un 30 % más. Cada nudo de la cordada suma un 5 % más.',m:{mie:1.3,ch:.05}}};
const RELIQUIAS=[
 {id:'r1',n:'Colmillo de lobo',d:'+3 de daño para todo el grupo.',m:{dmg:3}},{id:'r2',n:'Relicario astillado',d:'+2 de armadura para todo el grupo.',m:{arm:2}},
 {id:'r3',n:'Reloj sin agujas',d:'Todos los estados que dejas duran una ronda más.',m:{dur:1}},{id:'r4',n:'Cordel de plata',d:'Cada nudo suma un 5 % más.',m:{ch:.05}},
 {id:'r5',n:'Vela de sebo negro',d:'El grupo recibe un 20 % menos de miedo.',m:{mr:20}},{id:'r6',n:'Dado de hueso',d:'+5 % de crítico para todos.',m:{crit:5}},
 {id:'r7',n:'Copa del verdugo',d:'Quien mata recupera 12 de vida.',m:{kh:12}},{id:'r8',n:'Manta de peregrino',d:'Todos empiezan el combate con 10 de escudo.',m:{gs:10}},
 {id:'r9',n:'Espejo roto',d:'Aprovechar un estado hace 4 más, pero los enemigos hacen un 10 % más de daño.',m:{exp:4,mal:10}},{id:'r10',n:'Guantes de ladrón',d:'15 % de no gastar el estado que aprovechas.',m:{ref:15}},
 {id:'r11',n:'Corazón en salmuera',d:'+14 de vida máxima para todos.',m:{hp:14}},{id:'r12',n:'Pluma de cuervo',d:'+7 % de esquiva para todos.',m:{dodge:7}}];
if(typeof module!=='undefined')module.exports={NOCHES,CLASES,ESTADOS,INFO,ARBOL,DUOS,ENEMIGOS,ZONAS,RELIQUIAS};
