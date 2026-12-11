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

export const JOURNAL = [
  { id: 'pudu', name: 'Pudú', latin: 'Pudu puda', asset: 'pudu', text: 'Este pequeño ciervo habita bosques templados del sur de Chile y Argentina. La pérdida de cobertura y los perros de libre tránsito figuran entre las amenazas para su conservación.', source: 'Ministerio del Medio Ambiente', url: 'https://simbio.mma.gob.cl/Especies/Details/4604' },
  { id: 'fox', name: 'Zorro culpeo', latin: 'Lycalopex culpaeus', asset: 'fox', text: 'El culpeo es un cánido nativo con amplia distribución en Chile. Su encuentro con Pudunardo y los patrones de ataque son ficción.', source: 'Ministerio del Medio Ambiente', url: 'https://simbio.mma.gob.cl/Especies/Details/4518' },
  { id: 'maqui', name: 'Maqui', latin: 'Aristotelia chilensis', asset: 'maqui', text: 'Sus bayas oscuras forman parte de los frutos aprovechados en el bosque nativo chileno. La recuperación de energía es una regla del juego.', source: 'Instituto Forestal', url: 'https://bibliotecadigital.infor.cl/items/3326713b-3256-40e9-a48c-c710ffd49c5a' },
  { id: 'murta', name: 'Murta', latin: 'Ugni molinae', asset: 'murta', text: 'La murta, también conocida como murtilla, produce pequeños frutos aromáticos. Su efecto curativo pertenece a la ficción del juego.', source: 'Instituto Forestal', url: 'https://bibliotecadigital.infor.cl/entities/publication/20fff95b-8800-4d04-8bd9-96969067d0f0/full' },
  { id: 'strawberry', name: 'Frutilla chilena', latin: 'Fragaria chiloensis', asset: 'strawberry', text: 'La frutilla chilena es una de las especies que dieron origen a la frutilla cultivada. Aquí funciona como un recurso de exploración.', source: 'Instituto de Investigaciones Agropecuarias', url: 'https://biblioteca.inia.cl/server/api/core/bitstreams/f6d66309-0d53-43d9-8925-fc4645c9f30f/content' },
  { id: 'shoot', name: 'Brotes del sotobosque', latin: '', asset: 'shoot', text: 'Una señal de crecimiento entre la hojarasca. Estos brotes representan un recurso ficticio de energía sin identificar una especie ni atribuirle una dieta al pudú.', source: '', url: '' },
] as const;
