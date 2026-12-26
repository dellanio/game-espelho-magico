import type { Hand } from '../core/types';
import { touches } from './bubbles';
import { fit, Gate, reflect, type Box, type View } from './space';
export type Voice = 'caracol' | 'concha' | 'flor';
export const halo = 1.15;
const diameter = 0.26 * halo;

export class Pad {
  private gate = new Gate();
  private contacts = new Set<number>();
  private last = -Infinity;
  private startLevel = 0;
  since = -Infinity;
  lit = false;
  present = false;
  constructor(
    readonly name: Voice,
    public box: Box,
  ) {}
  level(t: number) {
    const amount = Math.min(1, Math.max(0, (t - this.since) / (this.lit ? 200 : 600)));
    return this.startLevel + ((this.lit ? 1 : 0) - this.startLevel) * amount;
  }
  private light(t: number, lit: boolean) {
    if (this.lit === lit) return;
    this.startLevel = this.level(t);
    this.since = t;
    this.lit = lit;
  }
  clear(t: number, explicit = false) {
    this.gate.reset(!explicit);
    this.contacts.clear();
    this.present = false;
    this.last = -Infinity;
    if (explicit) this.light(t, false);
    else {
      this.lit = false;
      this.startLevel = 0;
      this.since = -Infinity;
    }
  }
  update(t: number, hands: Hand[], arriving: boolean) {
    const { x, y, w } = this.box;
    const inside = (h: Hand) =>
      touches(h, { x, y, radius: w / (2 * halo) + (this.contacts.has(h.id) ? 0.15 * h.size : 0) });
    if (arriving) this.gate.reset();
    const active = this.gate.allow(t, hands, inside, true);
    const current = hands.filter(inside);
    const entered = active.length > 0 && !this.present;
    const explicit = hands.some((h) => this.contacts.has(h.id) && !inside(h));
    this.present = current.length > 0;
    if (this.present) {
      this.contacts = new Set(current.map((h) => h.id));
      if (entered) this.light(t, true);
      this.last = t;
    } else if (explicit || t - this.last > 400) {
      this.light(explicit ? t : this.last + 400, false);
      if (explicit || t - this.last > 1000) this.contacts.clear();
    }
    return entered;
  }
}
export class Chimes {
  phase = 'ready';
  cue?: Voice;
  readonly finished = false;
  pads: Pad[] = [];
  private next = 0;
  private waiting: Pad[] = [];
  private now = 0;
  constructor(v: View, center: boolean) {
    this.resetView(v, center);
  }
  resetView(v: View, center: boolean) {
    this.pause();
    const wide = v.width >= v.height;
    const left = fit(v, center ? (wide ? 0.32 : 0.28) : 0.2, wide ? 0.6 : 0.46, diameter, diameter, true);
    const middle = fit(v, 0.5, wide ? 0.76 : 0.7, diameter);
    this.pads = [new Pad('caracol', left), new Pad('concha', middle), new Pad('flor', reflect(v, left))];
  }
  releasePointer() {
    for (const p of this.pads) p.clear(this.now, true);
    this.waiting = [];
  }
  pause() {
    this.phase = 'ready';
    this.waiting = [];
    for (const p of this.pads) p.clear(this.now);
  }
  step(t: number, hands: Hand[]): false | Voice {
    this.now = t;
    const entered = this.pads.filter((p) => p.update(t, hands, t < 800));
    this.phase = this.pads.some((p) => p.lit) ? 'sounding' : 'ready';
    this.waiting = this.waiting.filter((p) => p.present);
    if (entered[0]) {
      this.cue = entered[0].name;
      this.waiting.push(entered[0]);
    }
    if (!this.waiting.length || t < this.next) return false;
    const note = this.waiting.shift()!.name;
    this.next = t + 350;
    return note;
  }
}
