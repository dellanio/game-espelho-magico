export const tones = {
  nevoa: [392, 523, 0.6],
  cesta: [330, 262, 0.4],
  vez: [330, 392, 0.5],
  caracol: [262, 262, 0.9],
  concha: [330, 330, 0.9],
  flor: [392, 392, 0.9],
} as const;
export type Tone = keyof typeof tones;

/** Um único efeito, gerado no dispositivo. O áudio nunca controla a brincadeira. */
export class BubbleSound {
  private context?: AudioContext;
  private voice?: OscillatorNode;
  private instrument?: { node: OscillatorNode; gain: GainNode };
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

  // A mesma senoide muda de frequência apenas com ganho zero.
  play(key: Tone) {
    const ctx = this.context;
    if (!ctx || ctx.state !== 'running' || !this.volume) return;
    const [first, second, duration] = tones[key];
    const single = first === second;
    const now = ctx.currentTime;
    let t = now;
    if (!this.instrument) {
      const node = ctx.createOscillator(),
        gain = ctx.createGain();
      gain.gain.setValueAtTime(0, t);
      node.connect(gain).connect(ctx.destination);
      node.start(t);
      this.instrument = { node, gain };
    } else {
      const { node, gain } = this.instrument;
      node.frequency.cancelScheduledValues(now);
      try {
        gain.gain.cancelAndHoldAtTime(now);
      } catch {
        const level = gain.gain.value;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(level, now);
      }
      t += 0.04;
      gain.gain.linearRampToValueAtTime(0, t);
    }
    const { node, gain } = this.instrument;
    const peak = ((single ? 0.08 : 0.12) * this.volume) / 100;
    function note(freq: number, start: number, end: number) {
      node.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(peak, start + (single ? 0.06 : 0.03));
      gain.gain.linearRampToValueAtTime(0, end);
    }
    const middle = t + duration / 2;
    note(first, t, single ? t + duration : middle);
    if (!single) note(second, middle, t + duration);
  }

  stop() {
    if (this.instrument) {
      this.instrument.node.disconnect();
      this.instrument.node.stop();
      this.instrument.gain.disconnect();
      this.instrument = undefined;
    }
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
