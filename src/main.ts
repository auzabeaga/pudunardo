import Phaser from 'phaser';
import './style.css';
import { APOLLO } from './game/config/palette';
import { Simulation } from './game/systems/Simulation';
import { ForestScene, type SceneBridge } from './game/scenes/ForestScene';
import { InputController } from './game/ui/InputController';
import { GameUI } from './game/ui/GameUI';
import { AudioCues } from './game/ui/Audio';
import { Leaderboard } from './services/supabase/Leaderboard';
APOLLO.forEach((c,i)=>document.documentElement.style.setProperty(`--apollo-${i}`,`#${c}`));
let simulation=new Simulation(48721);
const leaderboard=new Leaderboard(),audio=new AudioCues();
const input=new InputController(()=>{simulation.pause();input.clear();});
let ui:GameUI;
const bridge:SceneBridge={simulation,input:input.read,onFrame:()=>{ui.render();ui.tickToast();},onEffect:kind=>audio.play(kind)};
function restart(){input.clear();simulation=new Simulation(crypto.getRandomValues(new Uint32Array(1))[0]);simulation.start();bridge.simulation=simulation;ui.notify('Un nuevo camino. Sigue tu instinto.');}
ui=new GameUI(()=>simulation,leaderboard,restart,()=>audio.toggle());
input.bindTouch(document.getElementById('touch-controls')!);
ui.render();
const game=new Phaser.Game({type:Phaser.AUTO,parent:'game',width:480,height:270,pixelArt:true,roundPixels:true,antialias:false,backgroundColor:'#19332d',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[new ForestScene(bridge)],audio:{noAudio:true},fps:{target:60},render:{antialias:false,pixelArt:true,roundPixels:true}});
const blur=()=>{input.clear();if(simulation.phase==='playing')simulation.pause();};
const visibility=()=>{if(document.hidden)blur();};
window.addEventListener('blur',blur);document.addEventListener('visibilitychange',visibility);
void leaderboard.connect(()=>ui.refreshRanking());
// Explicitly opt-in test harness, removed from production by Vite's DEV constant.
if(import.meta.env.DEV&&new URLSearchParams(location.search).has('test')){
  Object.assign(window,{__PUDU__:{get simulation(){return simulation;},restart,game,input}});
}
if(import.meta.hot)import.meta.hot.dispose(()=>{game.destroy(true);input.dispose();audio.dispose();leaderboard.dispose();window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',visibility);});
