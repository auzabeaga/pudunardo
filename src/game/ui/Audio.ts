/** Small optional synthesized cues; no remote audio dependency. */
export class AudioCues {
  enabled=false; private ctx?:AudioContext;
  toggle(){this.enabled=!this.enabled;if(this.enabled){this.ctx??=new AudioContext();void this.ctx.resume();}return this.enabled;}
  play(kind:string){
    if(!this.enabled||!this.ctx||!['food','damage','level','alert'].includes(kind))return;
    const ctx=this.ctx,osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime;
    osc.type='sine';const f=kind==='food'?660:kind==='level'?880:kind==='alert'?220:110;
    osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(f*(kind==='damage'?.5:1.5),t+.12);
    gain.gain.setValueAtTime(.035,t);gain.gain.exponentialRampToValueAtTime(.001,t+.2);osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+.21);
  }
  dispose(){void this.ctx?.close();}
}
