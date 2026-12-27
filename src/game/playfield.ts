import { distance, type Hand, type Vec2 } from '../core/types';
import { touches } from './bubbles';
import { palm } from './imitate';
import type { View, Box } from './space';

export const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));
export const square = (x: number, y: number, w: number): Box => ({ x, y, w, h: w });

/** Área entre as faixas reservadas aos controles e ao aviso de fim. */
export class Field {
  top = 16;
  bottom: number;
  m: number;
  w: number;
  height: number;
  constructor(
    v: View,
    readonly centered: boolean,
  ) {
    this.bottom = v.height - 16;
    this.w = v.width;
    for (const r of v.blocked ?? []) {
      if (r.bottom <= v.height / 2) this.top = Math.max(this.top, r.bottom + 16);
      if (r.top >= v.height / 2) this.bottom = Math.min(this.bottom, r.top - 16);
    }
    this.height = this.bottom - this.top;
    this.m = Math.min(v.width, v.height, this.height * 2);
  }
  // O vídeo em modo cover também entrega pontos que ficaram fora do recorte.
  visibleHand(hands: Hand[], owner?: number) {
    const visible = hands.filter((hand) => {
      const { x, y } = palm(hand);
      return x >= 0 && x <= this.w && y >= this.top && y <= this.bottom;
    });
    return visible.find((hand) => hand.id === owner) ?? visible[0];
  }
  box(u: number, v: number, size: number) {
    return square(
      clamp(this.w * u, 16 + size / 2, this.w - 16 - size / 2),
      clamp(this.top + this.height * v, this.top + size / 2, this.bottom - size / 2),
      size,
    );
  }
  row(n: number, size: number, y: number) {
    const d = Math.min(size, (this.w - 32 - 8 * (n - 1)) / n);
    const gap = Math.min(
      (this.w - 32 - d) / (n - 1),
      Math.max(d + 8, this.m * (this.centered ? 0.26 : 0.42)),
    );
    return Array.from({ length: n }, (_, i) => this.box(0.5 + ((i - (n - 1) / 2) * gap) / this.w, y, d));
  }
  inside(p: Vec2, size: number) {
    return this.box(p.x / this.w, (p.y - this.top) / this.height, size);
  }
}

export function hit(boxes: Box[], hand: Hand, pointer = false, done?: Set<number>) {
  const p = palm(hand);
  let best = -1,
    nearest = Infinity;
  boxes.forEach((box, i) => {
    if (done?.has(i)) return;
    const d = distance(p, box);
    if (d < nearest && (pointer ? d <= box.w * 0.6 : touches(hand, { ...box, radius: box.w * 0.49 }))) {
      nearest = d;
      best = i;
    }
  });
  return best;
}

export class Activity {
  phase = 'ready';
  since = 0;
  finished = false;
  field: Field;
  constructor(v: View, centered: boolean) {
    this.field = new Field(v, centered);
  }
  protected start(phase: string, t: number) {
    this.phase = phase;
    this.since = t;
  }
  protected ending(t: number) {
    if (this.phase !== 'farewell') return false;
    this.finished = t - this.since >= 4500;
    return true;
  }
  pause() {
    if (this.phase !== 'farewell') this.phase = 'ready';
  }
  resetView(v: View, centered: boolean) {
    this.pause();
    this.field = new Field(v, centered);
  }
}
