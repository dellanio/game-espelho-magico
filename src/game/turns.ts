import { distance, type Hand } from '../core/types';
import { fit, reflect, Gate, type Box, type View } from './space';
import { touches } from './bubbles';

export const pieces = ['casco', 'mastro', 'vela grande', 'vela pequena', 'bandeira', 'lontra'] as const;
export class Turns {
  index = 0;
  phase = 'arriving';
  since = 0;
  finished = false;
  replay = false;
  private blocked = false;
  crowded(value: boolean) {
    this.blocked = value;
    if (value) this.gate.reset();
  }
  private silent = false;
  private gate = new Gate();
  private left!: Box;
  private right!: Box;
  boat!: Box;
  get cue() {
    return this.index === 6 || this.index % 2 ? 'right' : 'left';
  }
  get target() {
    return this.index % 2 ? this.right : this.left;
  }
  get other() {
    return this.index % 2 ? this.left : this.right;
  }
  constructor(v: View, center: boolean) {
    this.resetView(v, center, 0);
  }
  resetView(v: View, center: boolean, t: number) {
    const wide = v.width >= v.height && (!center || 0.2 * v.width >= 0.245 * v.height + 16);
    this.left = fit(v, center ? 0.3 : 0.18, wide ? 0.6 : 0.42, 0.22, 0.22, true);
    this.right = reflect(v, this.left);
    this.boat = fit(v, 0.5, wide ? 0.62 : 0.7, 0.36);
    const side = Math.max(
      this.boat.w * 0.75,
      Math.min(this.boat.w, (distance(this.left, this.boat) - 16) * 2 - this.left.w),
    );
    this.boat.w = this.boat.h = side;
    this.pause(t);
  }
  pause(t: number) {
    this.blocked = false;
    this.gate.reset();
    if (this.phase === 'placing') {
      this.silent = true;
      this.since = Math.min(this.since, t - 700);
    }
  }
  releasePointer() {
    this.gate.reset(false);
  }
  repeat(t: number) {
    if (this.phase !== 'ready') return;
    this.phase = 'arriving';
    this.since = t;
    this.replay = true;
    this.gate.reset();
  }
  advance(t: number) {
    if (this.phase === 'ready') this.place(t, true);
  }
  private place(t: number, silent: boolean) {
    this.phase = 'placing';
    this.since = t;
    this.silent = silent;
    this.gate.reset();
  }
  step(t: number, hands: Hand[]): false | 'vez' {
    const age = t - this.since;
    if (this.phase === 'arriving' && age >= 800) this.phase = 'ready';
    if ((this.phase === 'ready' || this.phase === 'arriving') && (this.blocked || hands.length > 2)) {
      this.gate.reset();
      return false;
    }
    if (this.phase === 'arriving') {
      const { x, y, w } = this.target;
      this.gate.observe(t, hands, (h) => touches(h, { x, y, radius: w / 2 }));
    }
    if (this.phase === 'ready') {
      const { x, y, w } = this.target;
      if (this.gate.allow(t, hands, (h) => touches(h, { x, y, radius: w / 2 })).length) this.place(t, false);
    } else if (this.phase === 'placing') {
      const sound = age >= 700 && !this.silent;
      if (sound) this.silent = true;
      if (age >= 1300) {
        this.since = t;
        this.replay = false;
        this.index++;
        if (this.index === 6) this.phase = 'farewell';
        else {
          this.phase = 'arriving';
        }
      }
      if (sound) return 'vez';
    } else if (this.phase === 'farewell' && age >= 5000) this.finished = true;
    return false;
  }
}
