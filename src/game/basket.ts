import { distance, type Hand, type Vec2 } from '../core/types';
import { touches } from './bubbles';
import { palm } from './imitate';
import { fit, reflect, constrain, between, Gate, type Box, type View } from './space';
export const order = ['estrela', 'estrela', 'concha', 'concha', 'estrela', 'concha'] as const;
export type Piece = (typeof order)[number];
export class Basket {
  phase = 'arriving';
  since = 0;
  index = 0;
  finished = false;
  object!: Box;
  origin!: Box;
  left!: Box;
  right!: Box;
  end!: Box[];
  from!: Box;
  owner?: number;
  private last = 0;
  private lost?: number;
  private wrong?: number;
  private showHint = false;
  hint?: number;
  duration = 500;
  private gate = new Gate();
  get cue() {
    return order[Math.min(this.index, 5)];
  }
  get target() {
    return this.cue === 'estrela' ? this.left : this.right;
  }
  get delay() {
    return this.index === 2 ? 800 : 0;
  }
  constructor(
    private v: View,
    center: boolean,
  ) {
    this.resetView(v, center, 0);
  }
  resetView(v: View, center: boolean, t: number) {
    this.v = v;
    this.left = fit(v, center ? 0.32 : 0.24, 0.76, 0.3, 0.24, true);
    this.right = reflect(v, this.left);
    const end = fit(
      v,
      0.5 - (this.left.w / 2 + Math.max(8, this.left.w * 0.06)) / v.width,
      0.68,
      0.3,
      0.24,
      true,
    );
    this.end = [end, reflect(v, end)];
    const box = fit(v, 0.5, 0.55, 0.2);
    if (box.x - this.left.x < (box.w + this.left.w) / 2 + 16)
      box.y = Math.min(box.y, this.left.y - (box.h + this.left.h) / 2 - 16);
    this.origin = box;
    this.pause(t);
  }
  pause(t: number) {
    this.owner = this.lost = this.hint = this.wrong = undefined;
    this.gate.reset();
    this.object = this.from = this.origin;
    if (this.phase === 'delivering') this.next(t);
    else if (this.phase === 'returning' || this.phase === 'carrying') this.start('ready', t);
  }
  route(to: Vec2, t: number) {
    return constrain(this.v, between(this.from, to, t));
  }
  accepts(b: Box, p: Vec2) {
    return (
      distance(p, this.origin) >= this.origin.w / 2 &&
      Math.abs(p.x - b.x) <= b.w * 0.75 &&
      p.y >= b.y - b.h &&
      p.y <= b.y + b.h / 2
    );
  }
  private start(phase: string, t: number) {
    this.phase = phase;
    this.since = t;
    this.from = this.object;
    this.owner = this.lost = this.wrong = this.hint = undefined;
    this.gate.reset();
  }
  private next(t: number) {
    this.index++;
    this.object = this.origin;
    this.start(this.index === 6 ? 'farewell' : 'arriving', t);
  }
  private get available() {
    return this.phase === 'ready' || this.phase === 'carrying';
  }
  repeat(t: number) {
    if (!this.available) return;
    this.showHint = false;
    this.start('returning', t);
  }
  advance(t: number) {
    if (!this.available) return;
    this.duration = 700;
    this.start('delivering', t);
  }
  releasePointer() {
    this.gate.reset(false);
  }
  step(t: number, hands: Hand[]): false | 'cesta' {
    const age = t - this.since;
    if (this.phase === 'farewell') {
      this.finished = age >= 5000;
      return false;
    }
    if (this.phase === 'arriving' || this.phase === 'returning') {
      const arriving = this.phase === 'arriving';
      if (age < (arriving ? this.delay + 400 : 600)) {
        this.gate.observe(t, hands, (h) => touches(h, { ...this.origin, radius: this.origin.w / 2 }));
        return false;
      }
      if (arriving) {
        this.phase = 'ready';
        this.since = t;
      }
    }
    if (this.phase === 'returning' && age >= 600) {
      this.object = this.origin;
      this.phase = 'ready';
      this.since = t;
      if (this.showHint) this.hint = t;
      this.showHint = false;
    }
    if (this.phase === 'delivering' && age >= this.duration + 900) {
      this.next(t);
      return false;
    }
    if (this.hint !== undefined && t - this.hint >= 1200) this.hint = undefined;
    if (this.phase === 'ready') {
      const onObject = (h: Hand) => touches(h, { ...this.object, radius: this.object.w / 2 });
      if (this.lost !== undefined && hands.some(onObject)) this.lost = t;
      const entrants = this.gate.allow(t, hands, onObject);
      const h = entrants.sort((a, b) => distance(palm(a), this.object) - distance(palm(b), this.object))[0];
      if (h) {
        this.start('carrying', t);
        this.owner = h.id;
        this.last = t;
      } else if (this.lost !== undefined && t - this.lost >= 3000) this.start('returning', t);
    } else if (this.phase === 'carrying') {
      const h = hands.find((h) => h.id === this.owner);
      if (!h) {
        this.wrong = undefined;
        if (t - this.last > 400) {
          const drop = this.last + 400;
          const owner = this.owner!;
          this.start('ready', t);
          this.lost = drop;
          this.gate.allow(t, hands, (h) => touches(h, { ...this.object, radius: this.object.w / 2 }));
          this.gate.lose(owner, this.last);
        }
        return false;
      }
      this.last = t;
      this.object = this.route(palm(h), age / 300);
      if (this.accepts(this.target, this.object)) {
        this.duration = 500;
        this.start('delivering', t);
        return 'cesta';
      }
      const other = this.cue === 'estrela' ? this.right : this.left;
      if (this.index >= 2 && this.accepts(other, this.object)) {
        this.wrong ??= t;
        if (t - this.wrong >= 800) {
          this.showHint = true;
          this.start('returning', t);
        }
      } else this.wrong = undefined;
    }
    return false;
  }
}
