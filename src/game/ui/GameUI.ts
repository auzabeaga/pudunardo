import { Simulation, type Phase } from '../systems/Simulation';
import { xpForLevel, PREDATORS, FOODS } from '../config/balance';
import { Leaderboard, NICKNAME_PATTERN } from '../../services/supabase/Leaderboard';
export const formatTime=(seconds:number)=>`${Math.floor(seconds/60).toString().padStart(2,'0')}:${Math.floor(seconds%60).toString().padStart(2,'0')}`;
const leaf=`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19 4C8 3 3 8 5 15s13 7 14-11Z" stroke="currentColor" stroke-width="1.5"/><path d="m4 21 11-12M9 16v-5m3 2h5" stroke="currentColor" stroke-width="1.5"/></svg>`;
const escapeHtml=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export class GameUI {
  private lastPhase?:Phase;private lastLevel=0;private hudClock=0;private lastHealth=0;
  private savedRuns=new WeakSet<Simulation>();
  private panel:HTMLElement;private hud:HTMLElement;private toast:HTMLElement;private rankingRequest=0;
  constructor(public sim:()=>Simulation,private board:Leaderboard,private restart:()=>void,private audio:()=>boolean) {
    document.querySelector('#app')!.innerHTML=`
      <a class="skip-link" href="#forest">Ir al juego</a>
      <div class="site-shell">
        <header class="masthead"><a class="brand" href="/" aria-label="Pudunardo, inicio"><span class="brand-mark">${leaf}</span><span>uzael<span class="brand-light">games</span><small>ESTUDIO INDEPENDIENTE · CHILE</small></span></a><div class="edition"><span class="status-dot"></span> SUPABASE BUILDER DAY <span class="edition-year">/ 2026</span></div><button class="sound icon-button" id="sound" aria-label="Activar sonido" aria-pressed="false">SONIDO <span id="sound-state">OFF</span></button></header>
        <main id="main"><div class="title-row"><div><div class="eyebrow"><span class="tiny-rule"></span> UN PEQUEÑO HABITANTE DEL SUR</div><h1>PUDUNARDO<span class="title-dot">.</span></h1></div><p class="title-description">Un bosque inmenso.<br>Una pequeña vida por proteger.</p></div>
        <section class="game-wrap game-compact" id="game-frame" aria-label="Pudunardo, arcade de supervivencia">
          <div class="frame-top">
            <span><span class="live-dot"></span> SELVA VALDIVIANA</span>
            <span class="frame-coordinates">39°48′ S &nbsp; 73°14′ O</span>
            <div class="frame-actions">
              <span id="connection">PARTIDA LOCAL</span>
              <button class="size-toggle" id="size-toggle" type="button" aria-controls="game-frame">Ampliar</button>
            </div>
          </div>
          <div class="game-stage" id="forest" tabindex="-1"><div id="game" role="img" aria-label="Bosque en pixel art; controla a Pudunardo con WASD o flechas"></div>
            <div id="hud" class="hud" hidden><div class="vitals"><div class="vital"><span>SALUD</span><div class="meter health" role="progressbar" aria-label="Salud" aria-valuemin="0" aria-valuemax="100"><i id="health-fill"></i></div><b id="health-value">100</b></div><div class="vital"><span>ENERGÍA</span><div class="meter stamina" role="progressbar" aria-label="Resistencia" aria-valuemin="0" aria-valuemax="100"><i id="stamina-fill"></i></div><b id="stamina-value">100</b></div><div class="experience"><span id="level">NV. 1</span><div class="meter xp"><i id="xp-fill"></i></div><b id="xp-value">0 / 40 XP</b></div></div><div class="run-stats"><span id="timer">00:00</span><span id="score">0 PTS</span><button id="pause" class="pause-button" aria-label="Pausar partida">Ⅱ</button></div><div id="hidden-status" class="hidden-status" hidden>ENTRE LAS HOJAS · OCULTO</div></div>
            <div class="toast" id="toast" role="status" aria-live="polite"></div><div id="overlay" class="overlay"></div>
            <div class="touch-controls" id="touch-controls" hidden><div class="dpad"><button data-key="ArrowUp" aria-label="Mover arriba">↑</button><button data-key="ArrowLeft" aria-label="Mover izquierda">←</button><button data-key="ArrowDown" aria-label="Mover abajo">↓</button><button data-key="ArrowRight" aria-label="Mover derecha">→</button></div><button data-key="ShiftLeft" class="touch-run">CORRER</button></div>
          </div><div class="frame-bottom"><span id="forest-message">EXPLORA. ALIMÉNTATE. SOBREVIVE.</span><span class="pixel-label"><i></i> PIXEL A PIXEL, AL SUR DEL MUNDO</span></div></section>
          <div class="below-game"><div class="controls"><span class="control-item"><kbd>W</kbd><span class="arrow-keys"><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span><span>Moverse <small>o flechas</small></span></span><span class="control-item"><kbd class="wide-key">SHIFT</kbd><span>Correr</span></span><span class="control-item"><kbd>ESC</kbd><span>Pausa</span></span><span class="control-item automatic"><span class="auto-icon">${leaf}</span><span>Come al acercarte</span></span></div><button id="guide" class="text-button">Guía del bosque <span>↗</span></button></div>
          <section class="field-note"><span class="note-number">01 / EL HABITANTE</span><p>Pequeño, tímido y extraordinario.<br>El pudú es uno de los ciervos más pequeños del mundo.<br><em>Este bosque también es su hogar.</em></p><div class="note-stamp">BOSQUE NATIVO<br><strong>VIDA SILVESTRE</strong><span>Explora con cuidado</span></div></section>
        </main><footer><span>HECHO CON CARIÑO POR <strong>UZAEL GAMES</strong></span><span>Un homenaje a los bosques del sur de Chile.</span><a href="https://github.com/auzabeaga/pudunardo" target="_blank" rel="noreferrer">GITHUB ↗</a></footer>
      </div>`;
    this.panel=document.querySelector('#overlay')!;this.hud=document.querySelector('#hud')!;this.toast=document.querySelector('#toast')!;
    document.querySelector('#pause')!.addEventListener('click',()=>this.sim().pause());
    document.querySelector('#sound')!.addEventListener('click',()=>{const enabled=this.audio();document.querySelector('#sound-state')!.textContent=enabled?'ON':'OFF';document.querySelector('#sound')!.setAttribute('aria-pressed',String(enabled));document.querySelector('#sound')!.setAttribute('aria-label',enabled?'Desactivar sonido':'Activar sonido');});
    document.querySelector('#guide')!.addEventListener('click',()=>this.showGuide());
    const frame = document.getElementById('game-frame')!;
    const sizeToggle = document.getElementById('size-toggle')!;
    sizeToggle.addEventListener('click', () => {
      const compact = frame.classList.toggle('game-compact');
      sizeToggle.textContent = compact ? 'Ampliar' : 'Reducir';
    });
    this.panel.addEventListener('keydown',this.trapFocus);
  }
  private trapFocus=(event:KeyboardEvent)=>{
    if(event.key!=='Tab')return;const buttons=[...this.panel.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled)')];if(!buttons.length)return;
    const first=buttons[0],last=buttons[buttons.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  };
  private show(html:string,wide=false){this.panel.hidden=false;this.panel.className=`overlay ${wide?'wide-overlay':''}`;this.panel.innerHTML=`<div class="modal-content" role="dialog" aria-modal="true" aria-labelledby="modal-title">${html}</div>`;this.panel.querySelector<HTMLElement>('button')?.focus({preventScroll:true});}
  render() {
    const s=this.sim();
    if(s.phase!==this.lastPhase||s.level!==this.lastLevel){this.lastPhase=s.phase;this.lastLevel=s.level;this.renderPhase();}
    if(performance.now()-this.hudClock<80)return;this.hudClock=performance.now();
    const p=s.player;
    this.setText('level',`NV. ${s.level}`);this.setText('timer',formatTime(s.time));this.setText('score',`${s.score.toLocaleString('es-CL')} PTS`);
    for(const [name,value,max] of [['health',p.health,p.maxHealth],['stamina',p.stamina,p.maxStamina]] as const){const fill=document.querySelector<HTMLElement>(`#${name}-fill`)!;fill.style.width=`${Math.max(0,value/max*100)}%`;fill.parentElement!.setAttribute('aria-valuenow',String(Math.round(value/max*100)));this.setText(`${name}-value`,String(Math.ceil(value)));}
    document.querySelector<HTMLElement>('#xp-fill')!.style.width=`${s.xp/xpForLevel(s.level)*100}%`;this.setText('xp-value',`${s.xp} / ${xpForLevel(s.level)} XP`);
    document.querySelector<HTMLElement>('#hidden-status')!.hidden=!p.hidden;
    if(p.health<this.lastHealth)this.notify('¡Cuidado! Corre y busca vegetación.');this.lastHealth=p.health;
    this.setText('connection',this.board.status==='online'?'SUPABASE CONECTADO':'PARTIDA LOCAL');
  }
  private setText(id:string,value:string){const node=document.getElementById(id)!;if(node.textContent!==value)node.textContent=value;}
  private renderPhase(){
    const s=this.sim();this.hud.hidden=s.phase==='menu';
    const touch=document.getElementById('touch-controls')!;touch.hidden=s.phase!=='playing';
    if(s.phase==='menu'){
      this.show(`<div class="menu-eyebrow">UNA AVENTURA EN LA SELVA VALDIVIANA</div><h2 id="modal-title" class="menu-title">Pequeño pudú.<br><em>Gran aventura.</em></h2><p class="menu-description">Sigue tu instinto. Encuentra alimento.<br>Y cuando el bosque despierte… corre.</p><button class="primary" id="play">Jugar <span>→</span></button><div class="menu-meta"><span class="status-dot"></span> SIN COMBATE · SIN PRISA AL COMENZAR</div>`);
      document.getElementById('play')!.onclick=()=>{s.start();document.getElementById('forest')!.focus();this.notify('Busca brotes y frutos. Se comen al acercarte.');};
      const actions=document.createElement('div');
      actions.className='online-actions';
      actions.innerHTML='<button class="secondary" id="ranking">Ver récords</button>';
      if(this.board.configured)actions.insertAdjacentHTML('beforeend','<button class="secondary" id="nickname">Cambiar apodo</button>');
      document.getElementById('play')!.after(actions);
      this.bindOnlineActions();
      this.setText('forest-message','EXPLORA. ALIMÉNTATE. SOBREVIVE.');
    }else if(s.phase==='playing'){
      this.panel.hidden=true;this.panel.innerHTML='';
      this.setText('forest-message',s.level===1?'EL BOSQUE ESTÁ TRANQUILO. BUSCA ALIMENTO.':`NIVEL ${s.level} · MANTÉN TUS OÍDOS ALERTA.`);
    }else if(s.phase==='paused'){
      this.show(`<div class="menu-eyebrow">UN RESPIRO ENTRE LOS ÁRBOLES</div><h2 id="modal-title">El bosque espera.</h2><p>Tu aventura está en pausa.</p><button class="primary" id="resume">Seguir explorando <span>→</span></button><button class="secondary" id="restart">Nueva partida</button><p class="small-copy">WASD / flechas para moverte · Shift para correr<br>Camina entre helechos para esconderte.</p>`);
      document.getElementById('resume')!.onclick=()=>{s.pause();document.getElementById('forest')!.focus();};document.getElementById('restart')!.onclick=this.restart;
    }else if(s.phase==='upgrade'){
      const newThreat=Object.values(PREDATORS).find(p=>p.level===s.level);
      this.show(`<div class="menu-eyebrow">EL BOSQUE TE ENSEÑA · NIVEL ${s.level}</div><h2 id="modal-title">Crece con el bosque.</h2><p>Elige un instinto para seguir tu camino.</p><div class="upgrade-grid">${s.choices.map((c,i)=>`<button class="upgrade-card" data-choice="${c.id}"><span class="upgrade-number">0${i+1}</span><span class="upgrade-glyph" aria-hidden="true">${c.glyph}</span><strong>${c.name}</strong><span>${c.detail}</span><b>ELEGIR →</b></button>`).join('')}</div><div class="threat-note">${newThreat?`NUEVA AMENAZA: ${newThreat.name.toLocaleUpperCase('es')} · MANTENTE ALERTA`:'LOS DEPREDADORES SON CADA VEZ MÁS PERSISTENTES'}</div>`,true);
      this.panel.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach(b=>b.onclick=()=>{s.choose(b.dataset.choice!);document.getElementById('forest')!.focus();});
    }else{
      if(!this.savedRuns.has(s)){this.savedRuns.add(s);this.board.save({score:s.score,seconds:s.time,level:s.level,seed:s.seed,foods_eaten:s.eaten,created_at:new Date().toISOString()});}
      this.show(`<div class="menu-eyebrow">CADA HUELLA CUENTA</div><h2 id="modal-title">Vuelve al bosque.</h2><p>Tu aventura termina. Un nuevo camino te espera.</p><div class="end-stats"><div><strong>${s.score.toLocaleString('es-CL')}</strong><span>PUNTOS</span></div><div><strong>${formatTime(s.time)}</strong><span>TIEMPO</span></div><div><strong>${s.level}</strong><span>NIVEL</span></div></div><button class="primary" id="restart">Volver a jugar <span>↻</span></button><button class="secondary" id="ranking">Ver récords</button><p class="small-copy">${s.eaten} alimentos recolectados · Récord guardado en este navegador</p>`);
      document.getElementById('restart')!.onclick=this.restart;
      this.bindOnlineActions();
      this.setText('forest-message','UNA PEQUEÑA VIDA. UNA GRAN AVENTURA.');
    }
  }
  notify(message:string){this.toast.textContent=message;this.toast.classList.add('visible');this.toast.dataset.until=String(performance.now()+4200);}
  tickToast(){if(performance.now()>Number(this.toast.dataset.until))this.toast.classList.remove('visible');}
  private bindOnlineActions() {
    document.getElementById('ranking')?.addEventListener('click', () => this.showRanking());
    document.getElementById('nickname')?.addEventListener('click', () => this.showNickname());
  }
  private showNickname() {
    this.show(`<h2 id="modal-title">Tu apodo</h2>
      <form id="nickname-form" class="nickname-form">
        <label for="nickname-input">Apodo público del ranking</label>
        <input id="nickname-input" name="nickname" autocomplete="nickname" minlength="2" maxlength="24" required value="${escapeHtml(this.board.nickname)}">
        <p id="nickname-status" role="status">Usa de 2 a 24 letras, números, espacios o guiones.</p>
        <button class="primary" type="submit">Guardar apodo</button>
      </form><button class="secondary" id="back">Volver</button>`);
    const form=this.panel.querySelector<HTMLFormElement>('#nickname-form')!;
    const input=form.querySelector<HTMLInputElement>('input')!;
    const button=form.querySelector<HTMLButtonElement>('button')!;
    const status=form.querySelector<HTMLElement>('#nickname-status')!;
    document.getElementById('back')!.onclick=()=>this.renderPhase();
    form.onsubmit=async event=>{
      event.preventDefault();
      if(!NICKNAME_PATTERN.test(input.value.trim())){
        status.textContent='Escribe un apodo válido de 2 a 24 caracteres.';
        input.focus();
        return;
      }
      button.disabled=true;
      status.textContent='Guardando…';
      const saved=await this.board.setNickname(input.value);
      if(!form.isConnected)return;
      button.disabled=false;
      status.textContent=saved?'Apodo guardado.':'No pudimos guardar tu apodo. Revisa la conexión y vuelve a intentarlo.';
    };
    input.focus({preventScroll:true});
  }
  private showRanking() {
    this.show(`<h2 id="modal-title">Récords</h2>
      <div id="ranking-list" aria-live="polite">Consultando récords…</div>
      <button class="secondary" id="back">Volver</button>`);
    document.getElementById('back')!.onclick=()=>{this.rankingRequest++;this.renderPhase();};
    void this.refreshRanking();
  }
  async refreshRanking() {
    const list=document.getElementById('ranking-list');
    if(!list)return;
    const request=++this.rankingRequest;
    const global=await this.board.ranking();
    if(request!==this.rankingRequest||!list.isConnected)return;
    const local=this.board.local();
    list.innerHTML=`<h3>RANKING GLOBAL <small>NO VERIFICADO</small></h3>${
      global?.length
        ? `<ol class="ranking">${global.map(r=>`<li><span>${escapeHtml(r.nickname)}</span><b>${r.score.toLocaleString('es-CL')} PTS</b></li>`).join('')}</ol>`
        : `<p>${global?'Aún no hay partidas en el ranking.':'El ranking global no está disponible por el momento.'}</p>`
    }<h3>EN ESTE NAVEGADOR</h3>${
      local.length
        ? `<ol class="ranking">${local.slice(0,5).map(r=>`<li><span>${formatTime(r.seconds)} · NV. ${r.level}</span><b>${r.score.toLocaleString('es-CL')} PTS</b></li>`).join('')}</ol>`
        : '<p>Aún no hay partidas guardadas.</p>'
    }`;
  }
  private showGuide(){
    const s=this.sim();if(s.phase==='upgrade')return;
    const previous=s.phase;if(previous==='playing')s.phase='paused';this.lastPhase=s.phase;
    this.show(`<div class="menu-eyebrow">NOTAS DE CAMPO</div><h2 id="modal-title">Escucha al bosque.</h2><div class="guide-grid"><div><h3>01 / EXPLORA</h3><p>WASD o flechas para caminar. Shift para correr. Tu energía se regenera al soltar Shift.</p><h3>02 / RECOLECTA</h3><p>Acércate a los alimentos. Sube de nivel y elige una de tres mejoras.</p></div><div><h3>03 / ESCONDETE</h3><p>Camina entre helechos, nalcas y quila. Al correr dejas de estar oculto.</p><h3>04 / ESCAPA</h3><p>El zorro llega al nivel 2; el perro al 3; la güiña al 4; el puma al 5. La alerta anuncia su ataque.</p></div></div><div class="food-guide">${FOODS.map((f,i)=>`<span><i style="background:var(--apollo-${f.color})"></i>${f.name} <b>${f.xp} XP</b><small>0${i+1}</small></span>`).join('')}</div><button class="primary" id="close-guide">Volver al bosque <span>→</span></button>`,true);
    document.getElementById('close-guide')!.onclick=()=>{s.phase=previous;this.lastPhase=undefined;this.render();};
  }
}
