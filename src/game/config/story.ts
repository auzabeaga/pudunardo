import type { Weather } from '../assets/ForestArt';

export interface StoryBeat {
  text: string;
  seconds: number;
  weather: Weather;
  tableau: 'family' | 'empty' | 'prints' | 'reunion';
  from: number;
  to: number;
  zoom: number;
  cue?: 'bark';
}

export const OPENING: readonly StoryBeat[] = [
  { text: 'En algún rincón del sur de Chile, donde la lluvia alimenta los bosques y los árboles guardan siglos de memoria, vivía un pequeño pudú.', seconds: 10, weather: 'dawn', tableau: 'family', from: 0, to: 108, zoom: 1.04 },
  { text: 'Su madre le había enseñado a escuchar el bosque, a reconocer sus frutos y a esconderse cuando llegaba el peligro.', seconds: 9, weather: 'dawn', tableau: 'family', from: 108, to: 153, zoom: 1.11 },
  { text: 'Pero aquella noche, el bosque dejó de sonar como siempre.', seconds: 6, weather: 'storm', tableau: 'empty', from: 66, to: 115, zoom: 1.05, cue: 'bark' },
  { text: 'Entre la lluvia y los ladridos, Pudunardo perdió lo único que conocía como hogar.', seconds: 9, weather: 'storm', tableau: 'empty', from: 109, to: 162, zoom: 1.10 },
  { text: 'Al amanecer, solo quedaban unas huellas.', seconds: 8, weather: 'morning', tableau: 'prints', from: 122, to: 200, zoom: 1.05 },
];

export const ENDING: readonly StoryBeat[] = [
  {text:'Miga se quedó en el lindero. Pudunardo reconoció el olor del bosque húmedo y siguió las últimas huellas.',seconds:7,weather:'clearing',tableau:'prints',from:130,to:155,zoom:1.05},
  {text:'Debajo de las ramas, su madre alzó la cabeza.',seconds:8,weather:'morning',tableau:'reunion',from:158,to:133,zoom:1.10},
];

export const JOURNAL = [
  { id: 'pudu', name: 'Pudú', latin: 'Pudu puda', asset: 'pudu', text: 'Este pequeño ciervo habita bosques templados del sur de Chile y Argentina. La pérdida de cobertura y los perros de libre tránsito figuran entre las amenazas para su conservación.', source: 'Ministerio del Medio Ambiente', url: 'https://simbio.mma.gob.cl/Especies/Details/4604' },
  { id: 'fox', name: 'Zorro culpeo', latin: 'Lycalopex culpaeus', asset: 'fox', text: 'El culpeo es un cánido nativo con amplia distribución en Chile. Su encuentro con Pudunardo y los patrones de ataque son ficción.', source: 'Ministerio del Medio Ambiente', url: 'https://simbio.mma.gob.cl/Especies/Details/4518' },
  { id: 'maqui', name: 'Maqui', latin: 'Aristotelia chilensis', asset: 'maqui', text: 'Sus bayas oscuras forman parte de los frutos aprovechados en el bosque nativo chileno. La recuperación de energía es una regla del juego.', source: 'Instituto Forestal', url: 'https://bibliotecadigital.infor.cl/items/3326713b-3256-40e9-a48c-c710ffd49c5a' },
  { id: 'murta', name: 'Murta', latin: 'Ugni molinae', asset: 'murta', text: 'La murta, también conocida como murtilla, produce pequeños frutos aromáticos. Su efecto curativo pertenece a la ficción del juego.', source: 'Instituto Forestal', url: 'https://bibliotecadigital.infor.cl/entities/publication/20fff95b-8800-4d04-8bd9-96969067d0f0/full' },
  { id: 'strawberry', name: 'Frutilla chilena', latin: 'Fragaria chiloensis', asset: 'strawberry', text: 'La frutilla chilena es una de las especies que dieron origen a la frutilla cultivada. Aquí funciona como un recurso de exploración.', source: 'Instituto de Investigaciones Agropecuarias', url: 'https://biblioteca.inia.cl/server/api/core/bitstreams/f6d66309-0d53-43d9-8925-fc4645c9f30f/content' },
  { id: 'shoot', name: 'Brotes del sotobosque', latin: '', asset: 'shoot', text: 'Una señal de crecimiento entre la hojarasca. Estos brotes representan un recurso ficticio de energía sin identificar una especie ni atribuirle una dieta al pudú.', source: '', url: '' },
  { id:'alerce',name:'Alerce',latin:'Fitzroya cupressoides',asset:'alerce',text:'Este árbol de crecimiento lento forma bosques en sectores altos del Alerce Costero. Algunos ejemplares viven miles de años.',source:'CONAF · Parque Nacional Alerce Costero',url:'https://www.conaf.cl/parque_nacionales/parque-nacional-alerce-costero/' },
  { id:'canelo',name:'Canelo',latin:'Drimys winteri',asset:'canelo',text:'En el Alerce Costero crece, entre otros lugares, en bosques húmedos y pantanosos junto con pitras y tepúes.',source:'CONAF · Parque Nacional Alerce Costero',url:'https://www.conaf.cl/parque_nacionales/parque-nacional-alerce-costero/' },
  { id:'filmFern',name:'Helechos película',latin:'Hymenophyllum (género)',asset:'filmFern',text:'Estos helechos pequeños crecen en los sectores húmedos y sombríos del bosque. Su presencia es una pista de la humedad del lugar.',source:'CONAF · Parque Nacional Alerce Costero',url:'https://www.conaf.cl/parque_nacionales/parque-nacional-alerce-costero/' },
  { id:'guina',name:'Güiña',latin:'Leopardus guigna',asset:'guina',text:'Este pequeño felino se asocia a bosques templados húmedos, entre ellos la selva valdiviana. Aquí aparece como un animal que puedes observar.',source:'Ministerio del Medio Ambiente',url:'https://simbio.mma.gob.cl/Especies/Details/4525' },
  { id:'puma',name:'Puma',latin:'Puma concolor',asset:'puma',text:'En Chile ocupa ambientes diversos, desde montañas hasta bosques nativos del sur. El duelo con Pudunardo es ficción.',source:'Ministerio del Medio Ambiente',url:'https://simbio.mma.gob.cl/Especies/Details/4530' },
  { id:'dog',name:'Perros de libre tránsito',latin:'Canis lupus familiaris',asset:'dog',text:'Los perros sin supervisión pueden hostigar a fauna silvestre o transmitirle enfermedades. Evitar sus incursiones en áreas naturales es responsabilidad de quienes los cuidan.',source:'Ministerio del Medio Ambiente · Tenencia responsable',url:'https://estrategia-aves.mma.gob.cl/wp-content/uploads/2023/03/MMA-2022-Estrategia-Nacional-TRM-y-Conservacion.pdf' },
  { id:'fragmentation',name:'Hábitat fragmentado',latin:'',asset:'fence',text:'Cuando un bosque continuo se divide en partes aisladas, a la fauna puede costarle más desplazarse entre ellas. Las zanjas y cercas de este nivel representan esas barreras.',source:'Ministerio del Medio Ambiente · Ficha del pudú',url:'https://simbio.mma.gob.cl/Especies/Details/4604' },
] as const;
