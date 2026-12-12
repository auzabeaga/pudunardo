import { PLAYER } from '../config/platform';
import { JOURNAL } from '../config/story';
import { LEVELS } from '../levels/campaign';
import { Campaign } from '../systems/Campaign';
import { DEFAULT_BINDINGS, type ActionName, type Progress, type Settings } from '../systems/LocalSave';

export type Mode = 'menu' | 'opening' | 'ending' | 'playing' | 'paused' | 'dead' | 'complete' | 'journal' | 'settings' | 'credits' | 'confirm';
export interface UIActions {
  action(name: string): void;
  settings(): Settings;
  progress(): Progress | undefined;
  setVolume(bus: 'music' | 'effects', value: number): void;
  reducedMotion(value: boolean): void;
  remap(action: ActionName, done: (success: boolean) => void): void;
  resetBindings(): void;
  touch(action: ActionName, pressed: boolean): void;
  portrait(asset: string): string;
}
const labels: Record<ActionName,string> = { left:'Izquierda',right:'Derecha',jump:'Saltar',crouch:'Agacharse',dodge:'Esquivar',attack:'Cabezazo',interact:'Interactuar',pause:'Pausa' };
const button = (action: string, label: string, primary = false) =>
  `<button type="button" class="${primary?'button primary':'button'}" data-action="${action}">${label}</button>`;
const leaf = '<span class="sigil" aria-hidden="true">❧</span>';
export const keyLabel = (code: string) => ({ Space:'Espacio',ShiftLeft:'Shift',ShiftRight:'Shift der.',Escape:'Esc',ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓' }[code] ?? code.replace(/^(Key|Digit)/,''));

export class GameUI {
  private readonly shell: HTMLElement;
  private readonly stage: HTMLElement;
  private readonly overlay: HTMLElement;
  private readonly hudRoot: HTMLElement;
  private readonly cinematic: HTMLElement;
  private readonly captionRoot: HTMLElement;
  private readonly interaction: HTMLElement;
  private readonly region: HTMLElement;
  private readonly controls: HTMLElement;
  private readonly life: HTMLElement;
  private readonly stamina: HTMLProgressElement;
  private readonly boss: HTMLElement;
  private readonly bossProgress: HTMLProgressElement;
  private readonly bossCue: HTMLElement;
  private readonly storyProgress: HTMLProgressElement;
  private readonly fullscreenButton: HTMLButtonElement;

  constructor(root: HTMLElement, private actions: UIActions) {
    root.innerHTML = `
      <main class="game-shell" id="shell">
        <div class="game-kicker"><span>UZAEL <strong>GAMES</strong></span><span class="edition-note">SELVA VALDIVIANA · CHILE</span><button type="button" class="button" id="fullscreen">Pantalla completa</button></div>
        <div class="game-stage" id="stage">
          <div id="game" aria-hidden="true"></div>
          <div id="hud" class="hud" hidden>
            <div class="vitals"><div class="health" id="life" aria-label="Salud"></div><progress id="stamina" max="${PLAYER.stamina}" value="${PLAYER.stamina}" aria-label="Resistencia"></progress></div>
            <button type="button" data-action="pause" class="pause-control" aria-label="Pausar">Ⅱ</button>
            <div class="region-note" id="region" hidden><strong></strong><small></small></div>
            <div class="interaction" id="interaction" hidden></div>
            <div class="boss" id="boss" hidden><span><b id="boss-name"></b><small id="boss-cue"></small></span><progress id="boss-progress" aria-label="Salud del adversario"></progress></div>
          </div>
          <div class="cinematic-ui" id="cinematic" hidden>
            <button type="button" class="button skip" data-action="skip">Omitir prólogo</button>
            <p class="caption" id="caption"></p><progress id="story-progress" max="1" value="0" aria-label="Progreso del prólogo"></progress>
          </div>
          <div class="overlay" id="overlay"></div>
        </div>
        <div id="touch" class="touch" hidden>
          <button type="button" data-touch="left" aria-label="Mover a la izquierda"><span class="direction left" aria-hidden="true"></span></button><button type="button" data-touch="right" aria-label="Mover a la derecha"><span class="direction" aria-hidden="true"></span></button>
          <button type="button" data-touch="crouch" aria-label="Agacharse"><span class="direction down" aria-hidden="true"></span></button>
          <button data-touch="interact">Acción</button><button data-touch="dodge">Esquiva</button><button data-touch="attack">Ataque</button><button data-touch="jump">Salto</button>
        </div>
        <div class="game-foot"><span>Un viaje al corazón del bosque</span><span id="help-line"></span></div>
      </main>`;
    const get = (id: string) => root.querySelector<HTMLElement>(`#${id}`)!;
    this.shell = get('shell'); this.stage = get('stage'); this.overlay = get('overlay'); this.hudRoot = get('hud');
    this.fullscreenButton = get('fullscreen') as HTMLButtonElement;
    this.fullscreenButton.addEventListener('click', () => void this.toggleFullscreen());
    document.addEventListener('fullscreenchange', this.updateFullscreenLabel);
    this.cinematic = get('cinematic'); this.captionRoot = get('caption'); this.interaction = get('interaction');
    this.region = get('region'); this.controls = get('touch'); this.life = get('life');
    this.stamina = get('stamina') as HTMLProgressElement; this.boss = get('boss'); this.bossProgress = get('boss-progress') as HTMLProgressElement;
    this.bossCue = get('boss-cue'); this.storyProgress = get('story-progress') as HTMLProgressElement;
    this.life.innerHTML = Array.from({length:PLAYER.health},()=>'<i aria-hidden="true"></i>').join('');
    this.refreshHelp();
    root.addEventListener('click', event => {
      const target = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-action]');
      if (target) this.actions.action(target.dataset.action!);
    });
    this.controls.querySelectorAll<HTMLButtonElement>('button[data-touch]').forEach(control => {
      const action = control.dataset.touch as ActionName;
      control.addEventListener('pointerdown', event => {
        event.preventDefault(); control.setPointerCapture(event.pointerId); this.actions.touch(action,true);
      });
      const release = () => this.actions.touch(action,false);
      for(const type of ['pointerup','pointercancel','lostpointercapture']) control.addEventListener(type,release);
    });
    for (const type of ['contextmenu','selectstart']) {
      this.controls.addEventListener(type, event => event.preventDefault());
    }
  }

  show(mode: Mode) {
    this.stage.dataset.mode = mode;
    this.hudRoot.hidden = mode !== 'playing';
    this.controls.hidden = mode !== 'playing';
    const isCinematic = mode==='opening'||mode==='ending';
    this.cinematic.hidden = !isCinematic;
    this.overlay.hidden = mode==='playing'||isCinematic;
    if (mode==='playing') {
      this.stage.setAttribute('tabindex','-1');
      this.stage.focus({preventScroll:true});
      return;
    }
    if (isCinematic) {
      this.caption('',0);
      const skip=this.cinematic.querySelector('button')!;
      skip.textContent=mode==='ending'?'Omitir desenlace':'Omitir prólogo';
      skip.focus({preventScroll:true});
      return;
    }
    const data = this.actions.progress();
    let panel: string;
    switch (mode) {
      case 'menu':
        panel = `<section class="title-card"><div class="title-ink">${leaf}<span>UNA AVENTURA DE UZAEL GAMES</span></div>
        <h1>Pudunardo<span>.</span></h1><p class="title-sub">${LEVELS[data?.level??1].name}</p><div class="title-menu">
        ${data?button('continue','Continuar',true):''}${button('new','Nueva partida',!data)}
        ${button('journal','Bitácora del Bosque')}${button('settings','Ajustes')}${button('credits','Créditos')}
        </div></section>`;
        break;
      case 'paused':
        panel = this.card('El bosque espera', `${button('resume','Continuar',true)}${button('journal','Bitácora del Bosque')}${button('settings','Ajustes')}${button('menu','Menú principal')}`);
        break;
      case 'dead':
        panel = this.card('Volver al refugio', `<p>Escucha el bosque y vuelve a intentarlo.</p>${button('retry','Reintentar',true)}${button('menu','Menú principal')}`);
        break;
      case 'complete': {
        const chapter=data?.level??1;
        if(chapter===1) panel=this.card('Más allá del claro',`<p><strong>Rulo</strong><br>«Vi a tu madre. Siguió hacia los árboles grandes. Ven, conozco el camino».</p>${button('next','Ir al capítulo 2',true)}${button('journal','Bitácora del Bosque')}${button('menu','Menú principal')}`);
        else if(chapter===2) panel=this.card('El otro lado del bosque',`<p>El puma se internó entre los árboles. Antes de irse, señaló con la mirada los claros que abrieron los humanos.</p>${button('next','Ir al capítulo 3',true)}${button('journal','Bitácora del Bosque')}${button('menu','Menú principal')}`);
        else panel=this.card('De vuelta en casa',`<p>Pudunardo encontró a su madre. Miga se quedó junto al sendero mientras la selva volvía a llenarse de sonidos.</p><p>Respetar los refugios del bosque y supervisar a los perros ayuda a proteger a su fauna.</p>${button('journal','Bitácora del Bosque',true)}${button('ending','Ver desenlace')}${button('menu','Menú principal')}`);
        break;
      }
      case 'journal': {
        const discovered = new Set(data?.discoveries ?? []);
        const entries = JOURNAL.filter(entry=>discovered.has(entry.id));
        const pages = entries.map(entry=>`<article class="journal-entry"><img src="${this.actions.portrait(entry.asset)}" width="66" height="66" alt=""><div><h3>${entry.name}</h3><i>${entry.latin}</i><p>${entry.text}</p>${entry.url?`<a href="${entry.url}" target="_blank" rel="noreferrer">${entry.source} ↗</a>`:''}</div></article>`).join('');
        panel = this.card('Bitácora del Bosque',`<div class="journal-pages">${pages||'<p>Explora el bosque para descubrir flora y fauna.</p>'}</div>${button('back','Volver')}`,'wide');
        break;
      }
      case 'credits':
        panel = this.card('Créditos', `<p><strong>Uzael Games</strong><br>Diseño, desarrollo, ilustración y audio original.</p><p>Paleta Apollo de AdamCYounis. El bosque y sus animales inspiran esta aventura ficticia.</p>${button('replay','Ver prólogo')}${button('back','Volver')}`);
        break;
      case 'settings': panel = this.settingsPanel(); break;
      case 'confirm': panel = this.card('Empezar de nuevo',`<p>La nueva partida reemplazará el progreso guardado en este navegador.</p>${button('begin','Empezar',true)}${button('back','Cancelar')}`); break;
      default: return;
    }
    this.overlay.innerHTML = panel;
    if (mode==='settings') this.bindSettings();
    this.overlay.querySelector('button')?.focus({preventScroll:true});
  }

  caption(text: string, progress: number) {
    if (this.captionRoot.textContent!==text) this.captionRoot.textContent=text;
    this.storyProgress.value=progress;
  }

  frame(campaign: Campaign) {
    const p=campaign.player;
    for(let i=0;i<this.life.children.length;i++) this.life.children[i].classList.toggle('spent',i>=p.health);
    this.life.setAttribute('aria-label',`Salud ${p.health} de ${PLAYER.health}`);
    this.stamina.value=p.stamina;
    const boss=campaign.boss;
    this.boss.hidden=!boss||boss.finished;
    if(boss&&!boss.finished){
      const name=this.boss.querySelector('#boss-name')!;
      if(name.textContent!==boss.tuning.name)name.textContent=boss.tuning.name;
      this.bossProgress.max=boss.tuning.health;
      this.bossProgress.value=boss.health;
      this.bossCue.textContent=boss.state==='tell'?'Prepárate':boss.vulnerable?'Ahora':boss.state==='phase'?'Se repliega':'';
    }
    const context=campaign.interaction;
    this.interaction.hidden=!context;
    if(context) {
      const instruction=context.kind==='checkpoint'?'Descansar y guardar':context.kind==='food'?'Comer':context.kind==='guide'?'Miga · Recuperar resistencia':`Observar: ${context.point.name}`;
      this.interaction.textContent=`${keyLabel(this.actions.settings().bindings.interact)} · ${instruction}`;
    }
    const sign=(!boss||boss.finished) && campaign.level.signs.find(s=>Math.abs(p.x-s.x)<94);
    this.region.hidden=!sign;
    if(sign){
      this.region.querySelector('strong')!.textContent=sign.title;
      this.region.querySelector('small')!.textContent=sign.text;
    }
  }

  private card(title: string, body: string, wide = '') {
    return `<section class="panel ${wide}" role="dialog" aria-labelledby="panel-title"><h2 id="panel-title">${title}</h2>${body}</section>`;
  }

  private settingsPanel() {
    const s=this.actions.settings();
    const keys=(Object.keys(labels) as ActionName[]).map(action=>`<div><span>${labels[action]}</span><button type="button" data-key="${action}" aria-label="Cambiar tecla: ${labels[action]}">${keyLabel(s.bindings[action])}</button></div>`).join('');
    return this.card('Ajustes',`<div class="settings"><div>
      <label for="music">Música</label><input id="music" type="range" min="0" max="100" value="${Math.round(s.music*100)}">
      <label for="effects">Sonidos</label><input id="effects" type="range" min="0" max="100" value="${Math.round(s.effects*100)}">
      <label class="checkbox"><input id="motion" type="checkbox" ${s.reducedMotion?'checked':''}> Reducir movimiento</label>
      </div><div class="keys">${keys}</div></div><p class="setting-status" role="status"></p>
      ${button('defaults','Restaurar teclas')}${button('back','Volver',true)}`,'wide');
  }

  private bindSettings() {
    for(const bus of ['music','effects'] as const) this.overlay.querySelector(`#${bus}`)?.addEventListener('input',event=>{
      this.actions.setVolume(bus,Number((event.target as HTMLInputElement).value)/100);
    });
    this.overlay.querySelector('#motion')?.addEventListener('change',event=>this.actions.reducedMotion((event.target as HTMLInputElement).checked));
    this.overlay.querySelectorAll<HTMLButtonElement>('[data-key]').forEach(control=>control.addEventListener('click',()=>{
      const action=control.dataset.key as ActionName;
      const status=this.overlay.querySelector('.setting-status')!;
      status.textContent=`Pulsa una tecla para ${labels[action].toLowerCase()}.`;
      this.actions.remap(action,success=>{
        control.textContent=keyLabel(this.actions.settings().bindings[action]);
        status.textContent=success?'Tecla guardada.':'Esa tecla no está disponible.';
        this.refreshHelp();
      });
    }));
  }

  refreshHelp() {
    const keys=this.actions.settings().bindings;
    this.shell.querySelector('#help-line')!.textContent=`${keyLabel(keys.left)}/${keyLabel(keys.right)} mover · ${keyLabel(keys.jump)} saltar · ${keyLabel(keys.crouch)} agacharse · ${keyLabel(keys.dodge)} esquivar · ${keyLabel(keys.attack)} cabezazo · ${keyLabel(keys.interact)} interactuar`;
  }

  dispose() { document.removeEventListener('fullscreenchange', this.updateFullscreenLabel); }

  private updateFullscreenLabel = () => {
    const expanded = document.fullscreenElement === this.shell || this.shell.classList.contains('expanded');
    this.fullscreenButton.textContent = expanded ? 'Salir de pantalla completa' : 'Pantalla completa';
  };

  private async toggleFullscreen() {
    if (document.fullscreenElement === this.shell) {
      await document.exitFullscreen();
    } else if (this.shell.classList.contains('expanded')) {
      this.shell.classList.remove('expanded');
    } else {
      try {
        if (!this.shell.requestFullscreen) throw new Error('Fullscreen unavailable');
        await this.shell.requestFullscreen();
      } catch {
        this.shell.classList.add('expanded');
      }
    }
    this.updateFullscreenLabel();
  }
}
