import { CHILDHOOD } from './childhood';
import type { Level, LevelNumber } from './types';

const GUARDIAN: Level = {
  id: 'guardian', name: 'El guardián del bosque', width: 3340,
  weather: 'storm', boss: 'puma', start: {x:73,y:296},
  terrain: [
    {x:0,y:296,w:480,h:97}, {x:480,y:270,w:176,h:124}, {x:656,y:300,w:258,h:94},
    {x:976,y:285,w:340,h:110}, {x:1316,y:300,w:340,h:95}, {x:1656,y:275,w:161,h:120},
    {x:1817,y:300,w:183,h:95}, {x:2000,y:328,w:132,h:75}, {x:2132,y:301,w:326,h:96},
    {x:2458,y:310,w:882,h:90},
    {x:196,y:251,w:108,h:14}, {x:320,y:212,w:82,h:14}, {x:730,y:246,w:90,h:13},
    {x:1094,y:237,w:123,h:14}, {x:1250,y:202,w:76,h:13}, {x:1398,y:252,w:119,h:14},
    {x:1860,y:248,w:98,h:13}, {x:2002,y:266,w:126,h:14}, {x:2170,y:249,w:110,h:14},
    {x:2310,y:209,w:102,h:14},
  ],
  hazards: [{x:2012,y:314,w:116,h:14}],
  waterfalls: [{x:943,y:154,h:205},{x:2064,y:158,h:167}],
  foods: [
    {id:'guard-maqui',x:362,y:205,kind:'maqui',health:1,stamina:35},
    {id:'guard-murta',x:1018,y:277,kind:'murta',health:2,stamina:25},
    {id:'guard-brote',x:1432,y:246,kind:'shoot',health:0,stamina:55},
    {id:'guard-frutilla',x:2350,y:202,kind:'strawberry',health:2,stamina:0},
  ],
  checkpoints: [{id:'tepa',x:1070,y:285,name:'Refugio sobre la cascada'},{id:'guardian-den',x:2545,y:310,name:'Raíces del guardián'}],
  signs: [
    {x:85,title:'El guardián del bosque',text:'Bajo la lluvia, las huellas apenas se distinguen.'},
    {x:802,title:'El rugido del agua',text:'Toma impulso antes de saltar el barranco.'},
    {x:1875,title:'Un puente de raíces',text:'Cruza por arriba para esquivar el torrente.'},
    {x:2500,title:'El claro del guardián',text:'Guarda en el refugio. Hay huellas más grandes que las tuyas.'},
  ],
  decor: [
    {x:110,y:296,kind:'alerce'},{x:238,y:296,kind:'canelo'},{x:430,y:296,kind:'moss'},
    {x:592,y:270,kind:'alerce'},{x:753,y:300,kind:'filmFern'},{x:990,y:285,kind:'fern'},
    {x:1230,y:285,kind:'guina'},{x:1310,y:285,kind:'canelo'},{x:1520,y:300,kind:'stone'},
    {x:1680,y:275,kind:'alerce'},{x:1860,y:300,kind:'filmFern'},{x:2190,y:301,kind:'canelo'},
    {x:2340,y:301,kind:'fern'},{x:2490,y:310,kind:'stone'},{x:2870,y:310,kind:'alerce'},
    {x:3260,y:310,kind:'canelo'},
  ],
  patrols: [{kind:'fox',x:784,y:300,range:63},{kind:'dog',x:1490,y:300,range:63},{kind:'fox',x:2280,y:301,range:56}],
  observations: [{x:235,y:296,entry:'canelo',name:'Canelo'},{x:753,y:300,entry:'filmFern',name:'Helecho película'},{x:1230,y:285,entry:'guina',name:'Güiña'}],
  arena:{entrance:2650,left:2630,right:3220,foxX:3020,floor:310}, exit:3290,
};

const EDGE: Level = {
  id: 'edge', name: 'Donde termina el bosque', width: 3660,
  weather: 'clearing', boss: 'pack', start:{x:65,y:305}, helper:{x:178,y:305},
  terrain: [
    {x:0,y:305,w:350,h:95}, {x:350,y:281,w:155,h:119}, {x:505,y:305,w:298,h:98},
    {x:867,y:296,w:310,h:103}, {x:1177,y:312,w:253,h:96}, {x:1430,y:280,w:180,h:120},
    {x:1610,y:306,w:388,h:92}, {x:2059,y:302,w:360,h:105}, {x:2419,y:310,w:1241,h:90},
    {x:214,y:256,w:90,h:13},{x:592,y:251,w:95,h:13},{x:917,y:237,w:95,h:13},
    {x:1051,y:212,w:86,h:13},{x:1282,y:262,w:93,h:13},{x:1538,y:235,w:105,h:13},
    {x:1722,y:251,w:106,h:14},{x:2200,y:248,w:104,h:14},{x:2338,y:213,w:89,h:14},
  ],
  hazards: [], waterfalls: [],
  foods: [{id:'edge-murta',x:636,y:244,kind:'murta',health:2,stamina:30},{id:'edge-maqui',x:1087,y:205,kind:'maqui',health:1,stamina:45},{id:'edge-berry',x:2272,y:241,kind:'strawberry',health:2,stamina:0}],
  checkpoints: [{id:'edge-shelter',x:1170,y:296,name:'Tronco del lindero'},{id:'edge-arena',x:2696,y:310,name:'Refugio antes de la jauría'}],
  signs: [
    {x:100,title:'Donde termina el bosque',text:'Un perrito de orejas caídas te observa desde el sendero.'},
    {x:708,title:'Un bosque interrumpido',text:'La zanja separa los dos lados del sendero. Salta con impulso.'},
    {x:1900,title:'Un refugio al otro lado',text:'Miga señala el camino de vuelta a los árboles.'},
    {x:2655,title:'Rulo y la jauría',text:'Rulo dio una señal. Los perros se turnan para atacar.'},
  ],
  decor:[
    {x:45,y:305,kind:'canelo'},{x:258,y:305,kind:'stump'},{x:438,y:281,kind:'fence'},{x:693,y:305,kind:'stump'},
    {x:925,y:296,kind:'fence'},{x:1110,y:296,kind:'fern'},{x:1250,y:312,kind:'stump'},
    {x:1512,y:280,kind:'fence'},{x:1690,y:306,kind:'stone'},{x:1884,y:306,kind:'stump'},
    {x:2100,y:302,kind:'fence'},{x:2370,y:302,kind:'canelo'},{x:2570,y:310,kind:'stump'},
    {x:2867,y:310,kind:'fence'},{x:3290,y:310,kind:'stump'},{x:3580,y:310,kind:'alerce'},
  ],
  patrols: [
    {kind:'dog',x:674,y:305,range:47},{kind:'fox',x:1018,y:296,range:56},
    {kind:'dog',x:1344,y:312,range:50},{kind:'dog',x:1850,y:306,range:58},{kind:'fox',x:2245,y:302,range:73},
  ],
  observations:[{x:925,y:296,entry:'fragmentation',name:'Hábitat fragmentado'}],
  arena:{entrance:2802,left:2780,right:3510,foxX:3230,floor:310},exit:3604,
};

export const LEVELS: Record<LevelNumber, Level> = {1:CHILDHOOD,2:GUARDIAN,3:EDGE};
export const nextLevel = (level: LevelNumber): LevelNumber | undefined => level===1?2:level===2?3:undefined;
