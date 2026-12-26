/** Um único efeito, gerado no dispositivo. O áudio nunca controla a brincadeira. */
export class BubbleSound {
  private context?: AudioContext;
  private voice?: OscillatorNode;
  private volume = 10;
  private previous = 10;
  onUnavailable: () => void = () => {};

  get level() {
    return this.volume;
  }

  setLevel(value: number) {
    this.volume = Math.min(100, Math.max(0, value));
    if (this.volume) this.previous = this.volume;
    this.stop();
  }

  toggle() {
    this.setLevel(this.volume ? 0 : this.previous);
  }

  unlock() {
    if (!this.volume) return;
    try {
      this.context ??= new AudioContext();
      if (this.context.state === 'suspended') {
        void this.context.resume().catch(() => this.onUnavailable());
      }
    } catch {
      this.onUnavailable();
    }
  }

  pop() {
    const ctx = this.context;
    if (!ctx || ctx.state !== 'running' || !this.volume) return;
    this.stop();
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    tone.frequency.setValueAtTime(330, t);
    tone.frequency.exponentialRampToValueAtTime(590, t + 0.095);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime((0.12 * this.volume) / 100, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.185);
    gain.gain.linearRampToValueAtTime(0, t + 0.2);
    tone.connect(gain).connect(ctx.destination);
    tone.onended = () => {
      gain.disconnect();
      if (this.voice === tone) this.voice = undefined;
    };
    tone.start(t);
    tone.stop(t + 0.2);
    this.voice = tone;
  }

  stop() {
    this.voice?.disconnect();
    this.voice?.stop();
    this.voice = undefined;
  }

  close() {
    this.stop();
    if (this.context) void this.context.close().catch(() => {});
    this.context = undefined;
  }
}
