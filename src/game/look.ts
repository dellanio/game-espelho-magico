import type { Hand, Size } from '../core/types';
import { touches } from './bubbles';

export class Look {
  cue: 'left' | 'right' = 'left';
  phase: 'pointing' | 'visible' | 'happy' = 'pointing';
  since = 0;
  private covered = false;
  constructor(private view: Size) {}

  get target() {
    const { width, height } = this.view;
    return {
      x: width * (this.cue === 'left' ? 0.18 : 0.82),
      y: height * 0.4,
      radius: Math.min(width, height) * 0.115,
    };
  }
  resetView(view: Size) {
    this.view = view;
    this.covered = true;
  }
  releasePointer() {
    this.covered = false;
  }
  repeat(now: number) {
    this.phase = 'pointing';
    this.since = now;
    this.covered = false;
  }
  advance(now: number) {
    this.cue = this.cue === 'left' ? 'right' : 'left';
    this.repeat(now);
  }
  step(now: number, hands: Hand[]) {
    const age = now - this.since;
    if (this.phase === 'happy') {
      if (age >= 2300) this.advance(now);
      return false;
    }
    const contact = hands.some((hand) => touches(hand, this.target));
    if (this.phase === 'pointing') {
      if (age >= 1600) {
        this.phase = 'visible';
        this.since = now;
        this.covered = contact;
      }
      return false;
    }
    if (!hands.length) return false;
    const touched = contact && !this.covered;
    this.covered = contact;
    if (touched) {
      this.phase = 'happy';
      this.since = now;
    }
    return touched;
  }
}
