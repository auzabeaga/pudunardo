import type { Input } from '../entities/types';
export class InputController {
  private keys=new Set<string>();private touch=new Set<string>();
  constructor(private onPause:()=>void){window.addEventListener('keydown',this.down);window.addEventListener('keyup',this.up);window.addEventListener('blur',this.clear);}
  private down=(e:KeyboardEvent)=>{
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
    if((e.code==='Escape'||e.code==='KeyP')&&!e.repeat)this.onPause();
    this.keys.add(e.code);
  };
  private up=(e:KeyboardEvent)=>{this.keys.delete(e.code);};
  clear=()=>{this.keys.clear();this.touch.clear();};
  read=():Input=>{const k=(...codes:string[])=>codes.some(c=>this.keys.has(c)||this.touch.has(c));return{x:Number(k('KeyD','ArrowRight'))-Number(k('KeyA','ArrowLeft')),y:Number(k('KeyS','ArrowDown'))-Number(k('KeyW','ArrowUp')),sprint:k('ShiftLeft','ShiftRight')};};
  bindTouch(root:HTMLElement){root.querySelectorAll<HTMLButtonElement>('[data-key]').forEach(b=>{
    b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);this.touch.add(b.dataset.key!);});
    const release=()=>this.touch.delete(b.dataset.key!);b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);
  });}
  dispose(){window.removeEventListener('keydown',this.down);window.removeEventListener('keyup',this.up);window.removeEventListener('blur',this.clear);}
}
