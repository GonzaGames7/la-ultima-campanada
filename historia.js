// HISTORIA: todos los textos de Vallehondo. Para cambiar el relato basta con tocar este archivo.
const INTRO=[
 {zona:'catedral',cam:[90,1.02],act:[['E','obispo',180,-1]],t:'En Vallehondo, la peste no entra por la sangre. Entra por la soledad.',bong:1},
 {zona:'bosque',cam:[40,1],act:[['E','apestado',-430,1],['E','apestado',-190,1],['E','apestado',60,1],['E','apestado',330,1]],t:'Los solitarios empezaron a oír una campana. Al tercer tañido, algo los arrastraba hacia ella.',bong:1},
 {zona:'bosque',cam:[120,1.02],act:[['E','talador',200,-1]],t:[['','El Talador vivía solo, pero los árboles le hacían compañía. Aguantó cuerdo, haciendo ataúdes con ellos.'],['','Hasta que taló el último. Entonces se quedó solo de verdad y perdió la cabeza.']]},
 {zona:'cripta',cam:[120,1.02],act:[['E','rey',200,-1]],t:'El Rey cerró la puerta con su pueblo fuera, para salvarse. Fue el primero en oírla.'},
 {zona:'catedral',cam:[110,1.12],act:[['E','obispo',180,-1]],t:'Y en la catedral, el Obispo sigue tocando. No soporta que se vaya nadie.',bong:1},
 {zona:'bosque',cam:[-40,1.02],act:[['H','brujo',2,-470],['H','clerigo',0,-190],['H','picaro',0,80],['H','guerrero',0,330]],cadena:1,t:'Vosotros os habéis atado unos a otros para que la soledad no os alcance. Una sola cuerda, hasta la catedral, para callar la campana.'},
 {zona:'bosque',cam:[60,1.12],act:[['H','brujo',2,-470],['H','clerigo',0,-190],['H','picaro',0,80],['H','guerrero',0,330]],cadena:1,t:'Nadie llega solo.',bong:1}
];
const EPILOGO=[
 {zona:'catedral',cam:[90,1.02],act:[['E','obispo',180,-1]],t:'El Obispo suelta la cuerda. No llamaba a los muertos. Llamaba a cualquiera.'},
 {zona:'catedral',cam:[0,1],grupo:1,cadena:1,t:'En once años, sois los primeros que han venido despiertos.'},
 {zona:'bosque',cam:[-40,1.06],grupo:1,cadena:1,t:'La campana calla. La cuerda ya no hace falta. Nadie se desata.'}
];
const ENTRADA=['Aquí hubo un bosque. El guardabosques lo convirtió en ataúdes, y todavía guarda tablas para vosotros.','El Rey mandó cerrar esta puerta con su pueblo fuera. Dentro solo se oye a una persona.','La campana ya no suena lejos. Suena encima. Que nadie suelte la cuerda.'];
// ini = al empezar, mitad = a media vida, fin = al caer, gana = si os derrota
const VOCES={
 talador:{ini:['Quietos. No os mováis.','Tengo que tomaros medidas.'],mitad:'¡Si os movéis, no encajáis!',fin:'¿Y el mío? ¿Quién va a clavar el mío?',gana:'Cabéis todos en uno. Menos mal. Quedaba poca madera.'},
 rey:{ini:['¿Quién os ha dejado entrar? Mandé cerrar.','Da igual. Arrodillaos. Hace mucho que nadie lo hace.'],mitad:'¡Guardia! ¡Guardia! ¿Por qué no viene nadie?',fin:'Dejad la puerta abierta. Por favor.',gana:'Otra vez en silencio. Como lo ordené.'},
 obispo:{ini:['Habéis venido. Y despiertos.','Quedaos. Nunca se queda nadie.'],mitad:'¡Si la campana calla, se irán todos!',fin:'Entonces, ¿ya puedo dejar de tocar?',gana:'Descansad. Mañana os vuelvo a llamar.'}
};
// hojas sueltas que se encuentran tras los combates, seis por zona
const HOJAS=[[
 ['Cuentas del guardabosques','Lunes, cuatro ataúdes. Martes, nueve. El miércoles me quedé sin pino y empecé con los robles.'],
 ['Cartel clavado en un árbol','Busco a mi marido, Anselmo. Salió de noche, descalzo. Si lo veis, no lo despertéis. Caminad un rato con él.'],
 ['Cuaderno de un niño','Mamá dice que no hay ninguna campana. Pero se tapa los oídos cuando cree que no la miro.'],
 ['Normas del aserradero','Nadie trabaja solo. Nadie duerme solo. Nadie vuelve solo a por la sierra.\nDebajo, a mano: «Volví a por la sierra».'],
 ['Bando real','Queda prohibido vivir solo. Quien enviude tendrá tres días para mudarse con un vecino. El Rey queda exento.'],
 ['Carta sin enviar','Señor Obispo: ya no me queda nadie a quien enterrar. He hecho un ataúd de mi talla, pero no tengo quien clave la tapa.']
],[
 ['Orden de cierre','Ciérrese la cripta por dentro. Entrarán el Rey, la corte y comida para un año. El pueblo rezará fuera.'],
 ['Diario del copero','Mes segundo: el Rey dice que somos muchos. Mes tercero: el Rey dice que seguimos siendo muchos.'],
 ['Arañazos en una losa','Somos la guardia. Juramos no dejarle solo. Nos mandó salir de uno en uno.'],
 ['Nota para la cocina','Cena para uno. Póngase la mesa para cuarenta. Al Rey le gusta ver los platos.'],
 ['Última página del copero','Esta noche me toca salir a mí. Él ya oye la campana. Yo no, porque todavía lo tengo a él. ¿Y él, a quién tendrá mañana?'],
 ['Normas de la cordada','Una sola cuerda para todos. Nadie se desata para dormir. Si uno cae, pesa sobre los de al lado. Si lo soltáis, no miréis atrás.']
],[
 ['Registro de bautismos','Año primero, doscientos doce. Año tercero, nueve. Año quinto, ninguno. La puerta se sigue abriendo los domingos.'],
 ['Plegaria del Obispo','Señor, que no muera ni uno más. Señor, ¿me oyes? Quien sea. Que no muera ni uno más.'],
 ['Respuesta, en otra tinta','Ninguno morirá. Tú llámalos. Vendrán.'],
 ['Nota de un acólito','La cera no duele. Duele que nos llame a todos por el mismo nombre.'],
 ['Cuaderno del campanero','Me ha despedido. Quiere tocar él. Llora mientras tira de la cuerda, y toca mejor que yo.'],
 ['Papel atado a la cuerda','Llevo once años tocando. Vienen todos. No se queda nadie.']
]];
// lo que confiesa cada clase junto a la hoguera
const CONDENAS={
 clerigo:'El Obispo me enseñó a rezar. Cuando empezó a tocar de noche, lo supe y me callé. Por eso pedí que me atarais bien.',
 guerrero:'Yo guardaba la puerta de la cripta. El Rey me mandó cerrar y cerré. Había gente llamando.',
 picaro:'Robaba a los que caminan dormidos. No se quejan. Una noche, uno de ellos era mi hermano.',
 barbaro:'Bajé del norte a saquear este reino y ya estaba vacío. Me quedé porque no soporto el silencio.',
 mago:'Quemé una aldea para parar la peste. La peste no estaba en la aldea.',
 brujo:'El Obispo me preguntó si había alguien al otro lado. Se lo presenté.'
};
// Sucesos del camino. z = zona, jefe = decide algo sobre el jefe de la zona.
// opción: [texto, resultado, clase que la desbloquea]. dec = decisión que se recuerda, hoja = una hoja de la Crónica
const SUCESOS=[
 {id:'ataud',z:0,jefe:1,n:'Un ataúd a medida',t:'Es enorme y no tiene tapa. Lleva tallado un nombre: el del Talador. Al lado hay un saco de clavos.',o:[
  ['Llevaros los clavos',{si:{dec:'clavos',txt:'Pesan, y tintinean a cada paso. Cuando os oiga, sabrá lo que lleváis.'}}],
  ['Dejar una flor dentro',{si:{mie:-20,txt:'Nadie sabe por qué lo ha hecho. Todos caminan más ligeros.'}}],
  ['Echarse una siesta dentro',{si:{cura:25,mie:-8,txt:'El Bárbaro duerme de un tirón. Dice que es la mejor cama del reino.'}},'barbaro']]},
 {id:'anselmo',z:0,n:'El hombre descalzo',t:'Camina dormido hacia la campana. Lleva el nombre cosido en la camisa: Anselmo.',o:[
  ['Caminar un rato con él',{si:{dec:'anselmo',mie:-12,txt:'Al amanecer parpadea. Pregunta por su mujer y echa a andar en dirección contraria.'}}],
  ['Registrarle los bolsillos',{prob:.6,si:{rel:1,mie:10,txt:'No se queja. Eso es lo peor.'},no:{mie:16,txt:'Vacíos. Alguien pasó antes, y tampoco le acompañó.'}}],
  ['Buscar a un hermano entre los que van detrás',{si:{mie:-28,txt:'No está. Pero el Pícaro ha dicho su nombre en voz alta por primera vez.'}},'picaro']]},
 {id:'nino',z:0,n:'El niño de la linterna',t:'No parpadea. Dice que su madre se fue con la campana y que conoce un atajo.',o:[
  ['Atarlo a la cuerda',{si:{dec:'nino',dano:8,hoja:1,txt:'Anda despacio y os retrasa. A cambio, os da lo que ha ido recogiendo por el camino.'}}],
  ['Seguirle por el atajo',{prob:.55,si:{mejora:1,txt:'El atajo pasa por el patio donde entrenaba la guardia.'},no:{dano:12,mie:10,txt:'El atajo no lleva a ninguna parte. Cuando os giráis, solo queda la linterna.'}}]]},
 {id:'maestra',z:0,n:'La maestra de armas',t:'Una mujer tuerta entrena sola, atada a un poste. Es para no irse de noche.',o:[
  ['Entrenar con ella',{si:{dano:10,mejora:1,txt:'Salís con moratones y un truco nuevo. Ella vuelve a atarse.'}}],
  ['Hacer noche a su lado',{si:{dec:'maestra',cura:20,txt:'Cuenta historias malas. Esa noche duerme sin la cuerda.'}}]]},
 {id:'pozo_seco',z:0,n:'Una voz en el pozo seco',t:'Alguien canta ahí abajo. Lleva días. Dice que no quiere subir, que solo quiere que le contesten.',o:[
  ['Cantar con él',{si:{mie:-18,txt:'Desafináis los dos. Al rato, la voz se ríe. Es la primera risa que oís en el bosque.'}}],
  ['Bajar a por él',{prob:.6,si:{dano:8,rel:1,txt:'No hay nadie. Solo un hueco con sus cosas, bien ordenadas, por si volvía.'},no:{dano:14,txt:'La cuerda resbala. Abajo solo hay eco, y el eco también se había quedado solo.'}}]]},
 {id:'columpio',z:0,n:'Un columpio en marcha',t:'Se mueve sin viento. En la tabla hay dos nombres tallados y uno está tachado.',o:[
  ['Empujarlo un rato',{si:{cura:18,txt:'Os turnáis. Nadie dice nada, y a todos les duele menos la espalda.'}}],
  ['Tallar los vuestros',{si:{mie:-14,mejora:1,dano:6,txt:'Alguien se corta con la navaja. Todos quieren que su nombre quede el más hondo.'}}]]},
 {id:'cartero',z:0,n:'El cartero sin puertas',t:'Reparte cartas en casas quemadas. Las mete por donde estaría la rendija.',o:[
  ['Pedirle la vuestra',{prob:.55,si:{hoja:1,mie:-8,txt:'Rebusca en la saca y os da una. No es para vosotros. Dice que ya no es para nadie.'},no:{mie:12,txt:'Tiene una para cada uno. Todas están en blanco.'}}],
  ['Ayudarle con el reparto',{si:{cura:15,mie:-8,txt:'Son diez casas. En la última hay luz, y os abren.'}}]]},
 {id:'lobos',z:0,n:'La loba atada',t:'Alguien ató una loba a un tocón y no volvió. Ha roído la cuerda hasta la mitad y ahí ha parado.',o:[
  ['Soltarla',{prob:.65,si:{mie:-10,rel:1,txt:'Se va, vuelve y os deja algo a los pies. Luego se va del todo.'},no:{dano:13,txt:'Muerde antes de entender. Después se tumba al lado del tocón otra vez.'}}],
  ['Dejarle comida y agua',{si:{mie:-16,txt:'Come mirándoos. No tira de la cuerda.'}}],
  ['Terminar de cortar la cuerda',{si:{mejora:1,txt:'El Bárbaro habla con ella en su idioma, que son sobre todo gruñidos. Aprendéis los dos importantes.'}},'barbaro']]},
 {id:'puerta',z:1,jefe:1,n:'La puerta de la cripta',t:'Por dentro, el cerrojo. Por fuera, once años de arañazos.',o:[
  ['Abrirla',{si:{dec:'puerta',dano:10,txt:'Cuesta sangre moverla. Entra aire, y con el aire, ruido de gente.'}}],
  ['Rezar por los que llamaron',{si:{mie:-20,txt:'Nadie contesta al otro lado. Tampoco esperabais que lo hiciera.'}}],
  ['Que la abra quien la cerró',{si:{dec:'puerta',mie:-10,txt:'El Guerrero pide un momento a solas. Nadie se lo da. La puerta se abre entre todos.'}},'guerrero']]},
 {id:'mesa',z:1,n:'La mesa del Rey',t:'Cuarenta platos servidos. Una sola silla.',o:[
  ['Comer de pie',{prob:.65,si:{cura:30,txt:'Está frío y es excelente. Alguien lo cocina cada noche.'},no:{dano:12,txt:'Lleva servido mucho más tiempo del que parecía.'}}],
  ['Llevaros la plata',{si:{rel:1,mie:12,txt:'Al levantar el plato, la silla se mueve un poco hacia vosotros.'}}],
  ['Invitar a los que faltan',{si:{cura:18,mie:-12,txt:'El Brujo da dos palmadas. Los cuarenta platos se vacían, y nadie se siente mal acompañado.'}},'brujo']]},
 {id:'guardia',z:1,n:'El último de la guardia',t:'Un esqueleto sigue firme ante una puerta vacía. Juró no dejar solo al Rey.',o:[
  ['Darle el relevo',{si:{dano:8,mejora:1,txt:'Suelta la lanza y por fin se cae. Os ha enseñado dónde poner los pies.'}}],
  ['Preguntarle qué pasó',{prob:.65,si:{hoja:1,mie:-10,txt:'No puede hablar, pero señala una losa suelta.'},no:{dano:13,txt:'Pide el santo y seña. No lo sabéis.'}}]]},
 {id:'espejo',z:1,n:'El espejo tapado',t:'Alguien respira detrás de la tela, al mismo ritmo que vosotros.',o:[
  ['Destaparlo',{prob:.55,si:{mejora:1,txt:'Os veis luchar, mejor que nunca. Tomáis nota.'},no:{mie:18,txt:'Cada uno se ve a sí mismo. Solo.'}}],
  ['Dejarlo como está',{si:{mie:-14,txt:'La respiración se calma. La vuestra también.'}}],
  ['Fundirlo',{si:{rel:1,dano:12,txt:'El Mago apunta mejor que la otra vez. Entre el cristal hay algo que no se quema.'}},'mago']]},
 {id:'cuerda',z:2,jefe:1,n:'El hueco del campanario',t:'La cuerda de la campana baja hasta aquí. Está tensa, y caliente de tanto uso.',o:[
  ['Cortar un cabo',{si:{dec:'cuerda',mie:12,txt:'Arriba, la campana se retrasa. Es la primera vez en once años.'}}],
  ['Dar un tirón suave',{prob:.6,si:{mie:-25,txt:'La cuerda se para. Alguien, arriba, escucha. Luego contesta con otro tirón.'},no:{mie:14,txt:'La cuerda tira de vuelta, con mucha más fuerza.'}}],
  ['Llamarle por su nombre de pila',{si:{dec:'cuerda',mie:-10,txt:'El Clérigo lo dice una vez. La cuerda se afloja.'}},'clerigo']]},
 {id:'pila',z:2,n:'La pila bautismal',t:'Está llena y limpia. Alguien cambia el agua cada domingo, por si acaso.',o:[
  ['Lavaros las heridas',{si:{cura:24,txt:'El agua sale roja y al momento vuelve a estar clara.'}}],
  ['Escribir vuestros nombres en el registro',{si:{hoja:1,mie:-10,txt:'Hacía años que nadie usaba esa página. Entre las hojas hay un papel suelto.'}}]]},
 {id:'cera',z:2,n:'Los acólitos de cera',t:'Tres acólitos arden despacio. Piden que alguien les diga cómo se llaman.',o:[
  ['Ponerle un nombre a cada uno',{si:{dec:'nombres',mie:-16,txt:'Los repiten en voz baja, una y otra vez, para que no se les olviden.'}}],
  ['Apagarlos',{prob:.6,si:{rel:1,txt:'Dan las gracias. Uno deja caer algo que llevaba dentro de la cera.'},no:{dano:16,txt:'La cera os salpica. Siguen ardiendo.'}}]]},
 {id:'campanero',z:2,n:'El campanero',t:'Lleva sentado fuera desde que lo despidieron. Practica con una cuerda que no llega a ninguna parte.',o:[
  ['Aprender de él',{si:{mejora:1,mie:8,txt:'Todo está en el ritmo: cuándo tirar y cuándo dejar que tire el otro.'}}],
  ['Sentaros a su lado',{si:{dec:'campanero',cura:18,txt:'No habla mucho. Al iros, os da las gracias por el ruido.'}}]]}
];
// decisiones sobre los jefes: empiezan con menos vida y os reciben con otra frase
const DEBIL_VIDA=.75;   // vida con la que empieza un jefe debilitado
const DEBIL={talador:['clavos','Esos clavos son míos. ¿Habéis venido a cerrarme la tapa?'],rey:['puerta','¿Quién ha abierto? Oigo pasos. Oigo… gente.'],obispo:['cuerda','La cuerda va floja y me tiemblan las manos. ¿Habéis sido vosotros?']};
// qué fue de cada uno, en la pantalla final
const ECOS={
 clavos:'Alguien le clavó la tapa al Talador. Con cuidado, como lo habría hecho él.',
 anselmo:'Anselmo llegó a casa. Su mujer fue quitando los carteles, árbol por árbol.',
 nino:'El niño de la linterna encontró a su madre en el camino de vuelta. Fue él quien la despertó.',
 maestra:'La maestra tuerta tiene alumnos. Ya no duerme atada.',
 puerta:'La puerta de la cripta sigue abierta. Los domingos entra gente a comer.',
 cuerda:'Con el cabo que cortasteis, alguien ha hecho un columpio.',
 nombres:'Los acólitos se llaman entre ellos a todas horas. Nadie les pide que paren.',
 campanero:'El campanero tiene trabajo otra vez. Dice que solo tocará en las bodas.'
};
// los que se quedaron atrás: lo que se les dice al llamarlos y lo que contestan al volver en sí
const LLAMADAS=['¡Eh! ¡Somos nosotros!','¡Mira la cuerda! ¡Es tuya!','¡No oigas eso, óyeme a mí!','¡Te guardamos el sitio!','¡Vuelve a casa!'];
const VUELTA={
 clerigo:'¿Quién…? Estaba rezando. No me acordaba de por quién.',
 guerrero:'Bajad las armas. Bajad las… ¿Sois vosotros?',
 picaro:'Os he oído a la primera. Lo que pasa es que no me lo creía.',
 barbaro:'Qué silencio había. Hablad. Hablad todos a la vez.',
 mago:'He contado los pasos hasta aquí. Se me olvidó contar los de vuelta.',
 brujo:'Al otro lado no había nadie. Eso era lo peor.'};
const OLVIDO='Cae al suelo y respira. Lo llevan a casa entre dos. Cuando despierta, os da las gracias de usted.';
// la posada, según cómo acabó la última salida
const POSADA={nueva:'La única casa con luz. Aquí nadie duerme solo.',gana:'La campana calla. Aun así, esta noche nadie ha querido irse a su cuarto.',casa:'Habéis vuelto. Alguien ha puesto un plato para cada uno.',muere:'Volvieron de uno en uno, arrastrando la cuerda. Todavía queda sopa.'};
// a quien se le soltó la cuerda, en la pantalla final
const SOLTADO=['en el bosque','en la cripta','en la catedral'];
// final secreto: solo con la Crónica completa
const PETICION=[['obispo','Os vais. Claro. Se van todos.'],['','Lo habéis leído todo: las cuentas, las cartas, el papel de la cuerda. Sabéis lo que está pidiendo.']];
const QUEDA={
 clerigo:'Lo supe y me callé. Ahora me toca escuchar.',
 guerrero:'Una vez cerré una puerta. Esta la dejo abierta y me quedo al lado.',
 picaro:'A mi hermano no lo acompañó nadie.',
 barbaro:'Hago ruido hasta dormido. Aquí hacía falta.',
 mago:'Esta vez me quedo hasta que se apague el fuego.',
 brujo:'Al otro se lo presenté yo. Lo justo es que me quede también.'
};
const SECRETO={
 noche:['¿Hasta mañana?','Hasta mañana. Y pasado, ya veremos.'],
 vuelta:'Los demás vuelven por el bosque. En la cuerda queda un nudo vacío, y nadie lo deshace.',
 vuelta1:'De vuelta por el bosque, la cuerda va floja. Pero por el camino ya hay gente despierta.',
 alba:'Al amanecer suena la campana. Una sola vez. No llama a nadie: despierta.'
};
if(typeof module!=='undefined')module.exports={LLAMADAS,VUELTA,OLVIDO,POSADA,INTRO,EPILOGO,ENTRADA,VOCES,HOJAS,CONDENAS,SUCESOS,DEBIL,DEBIL_VIDA,ECOS,QUEDA};
