import type { Actions } from '../player/Pudu';
import { DEFAULT_BINDINGS, type ActionName, type Bindings } from '../systems/LocalSave';

const alternates: Partial<Record<ActionName, readonly string[]>> = {
  left: ['ArrowLeft'], right: ['ArrowRight'], dodge: ['ShiftRight'], crouch: ['ArrowDown'],
};

/** All gameplay reads a device-neutral action snapshot. */
export class InputController {
  private held = new Set<ActionName>();
  private presses = new Set<ActionName>();
  private releases = new Set<ActionName>();
  private physical = new Map<string, ActionName>();
  private capture?: (code: string) => void;

  constructor(private bindings: () => Bindings, private inGame: () => boolean, private pause: () => void) {
    window.addEventListener('keydown', this.keydown);
    window.addEventListener('keyup', this.keyup);
    window.addEventListener('blur', this.clear);
  }

  captureNext(handler: (code: string) => void) {
    this.clear();
    this.capture = handler;
  }

  cancelCapture() { this.capture = undefined; }

  press(action: ActionName) {
    if (action === 'pause') { this.pause(); return; }
    if (!this.held.has(action)) this.presses.add(action);
    this.held.add(action);
  }

  release(action: ActionName) {
    if (this.held.delete(action)) this.releases.add(action);
  }

  clear = () => { this.held.clear(); this.presses.clear(); this.releases.clear(); this.physical.clear(); };

  sample(): Actions {
    const actions = {
      move: Number(this.held.has('right')) - Number(this.held.has('left')),
      jump: this.presses.has('jump'),
      jumpHeld: this.held.has('jump'),
      dodge: this.presses.has('dodge'),
      attackHeld: this.held.has('attack'),
      attackReleased: this.releases.has('attack'),
      interact: this.presses.has('interact'),
      crouch: this.held.has('crouch'),
    };
    this.presses.clear();
    this.releases.clear();
    return actions;
  }

  destroy() {
    window.removeEventListener('keydown', this.keydown);
    window.removeEventListener('keyup', this.keyup);
    window.removeEventListener('blur', this.clear);
  }

  private keydown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
    if (this.capture) {
      event.preventDefault();
      const capture = this.capture;
      this.capture = undefined;
      capture(event.code);
      return;
    }
    const keys = this.bindings();
    const names = Object.keys(keys) as ActionName[];
    const action = names.find(name => keys[name] === event.code)
      ?? names.find(name => keys[name] === DEFAULT_BINDINGS[name] && alternates[name]?.includes(event.code));
    if (!action || (action !== 'pause' && !this.inGame())) return;
    event.preventDefault();
    this.physical.set(event.code, action);
    this.press(action);
  };

  private keyup = (event: KeyboardEvent) => {
    const action = this.physical.get(event.code);
    this.physical.delete(event.code);
    if (action && !Array.from(this.physical.values()).includes(action)) this.release(action);
  };
}
