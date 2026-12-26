import { distance, type Hand, type Vec2 } from '../core/types';
import { touches } from './bubbles';
import { palm } from './imitate';
import { Gate, constrain, type Box, type View } from './space';

export const shapes = ['quadrado', 'triangulo', 'circulo'] as const;
export type Shape = (typeof shapes)[number];
type Row = Record<Shape, Box>;
type Drag = { key: Shape; owner: number; start: Vec2; last: number; lost: boolean; moved: boolean };
export type PointerAction = 'down' | 'move' | 'idle';

export class Shapes {
  phase: 'ready' | 'carrying' | 'selected' | 'placed' | 'farewell' = 'ready';
  since = 0;
  finished = false;
  placed = new Set<Shape>();
  pieces!: Row;
  slots!: Row;
  cue?: Shape;
  object?: Box;
  private drag?: Drag;
  private gate = new Gate();

  constructor(private view: View, center: boolean) {
    this.resetView(view, center);
  }

  resetView(v: View, center: boolean) {
    this.view = v;
    this.pause();
    const { width, height } = v;
    const m = Math.min(width, height);
    let top = 16, bottom = height - 16;
    for (const r of v.blocked ?? []) {
      if (r.bottom <= height / 2) top = Math.max(top, r.bottom + 16);
      if (r.top >= height / 2) bottom = Math.min(bottom, r.top - 16);
    }
    const d = Math.min(m * 0.22, (bottom - top - 16) / 2, (width - 64) / 3);
    const gap = Math.max(d + 12, Math.min(width * 0.31, m * (center ? 0.27 : 0.38)));
    const y1 = Math.max(top + d / 2, Math.min(height * (center ? 0.4 : 0.34), bottom - 1.5 * d - 16));
    const y2 = Math.max(y1 + d + 16, Math.min(height * (center ? 0.64 : 0.7), bottom - d / 2));
    const box = (column: number, y: number) => ({ x: width / 2 + column * gap, y, w: d, h: d });
    this.slots = { circulo: box(-1, y1), quadrado: box(0, y1), triangulo: box(1, y1) };
    this.pieces = { quadrado: box(-1, y2), triangulo: box(0, y2), circulo: box(1, y2) };
  }

  private clear() {
    this.phase = 'ready';
    this.drag = this.cue = this.object = undefined;
    this.gate.reset();
  }
  pause() {
    if (this.phase === 'carrying' || this.phase === 'selected') this.clear();
    this.gate.reset();
  }
  repeat() {
    if (this.phase !== 'farewell' && this.phase !== 'placed') this.clear();
  }
  advance(t: number) {
    if (this.phase === 'farewell' || this.phase === 'placed') return;
    const key = this.cue ?? shapes.find((k) => !this.placed.has(k));
    if (key) this.place(key, t);
  }
  private place(key: Shape, t: number) {
    this.phase = 'placed';
    this.since = t;
    this.cue = key;
    this.placed.add(key);
    this.drag = this.object = undefined;
    this.gate.reset();
    return true;
  }
  private matches(key: Shape, point: Vec2) {
    const target = this.slots[key];
    return distance(target, point) <= target.w * 0.56;
  }
  private pick(h: Hand, pointer: boolean) {
    const p = palm(h);
    return shapes
      .filter((k) => {
        if (this.placed.has(k)) return false;
        const b = this.pieces[k];
        return pointer ? distance(b, p) <= b.w * 0.58 : touches(h, { ...b, radius: b.w / 2 });
      })
      .sort((a, b) => distance(p, this.pieces[a]) - distance(p, this.pieces[b]))[0];
  }
  // Um toque curto seleciona. Depois, basta tocar no molde correspondente.
  endDrag() {
    if (!this.drag) return;
    if (this.drag.moved) this.clear();
    else {
      this.phase = 'selected';
      this.drag = this.object = undefined;
    }
  }
  releasePointer() {
    if (this.drag) this.clear();
  }

  step(t: number, hands: Hand[], pointer?: PointerAction): boolean {
    if (this.phase === 'farewell') {
      this.finished = t - this.since >= 5000;
      return false;
    }
    if (this.phase === 'placed') {
      if (t - this.since < 700) return false;
      this.clear();
      if (this.placed.size === shapes.length) {
        this.phase = 'farewell';
        this.since = t;
        return false;
      }
    }
    if (pointer === 'idle') return false;
    if (this.drag) {
      const drag = this.drag;
      const h = hands.find((hand) => hand.id === drag.owner);
      if (!h) {
        drag.lost = true;
        if (t - drag.last > 400) this.clear();
        return false;
      }
      const p = palm(h);
      const b = this.pieces[drag.key];
      if (drag.lost) {
        // Uma falha breve só permite retomar de onde a peça parou.
        const at = this.object!;
        if (t - drag.last > 400 || !touches(h, { ...at, radius: at.w / 2 })) {
          this.clear();
          return false;
        }
        drag.start = { x: p.x + b.x - at.x, y: p.y + b.y - at.y };
        drag.lost = false;
        drag.last = t;
        return false;
      }
      drag.last = t;
      // Preservar o ponto de contato, mesmo se a criança tocar com o punho.
      const x = b.x + p.x - drag.start.x, y = b.y + p.y - drag.start.y;
      this.object = constrain(this.view, { ...b, x, y });
      drag.moved ||= distance(drag.start, p) > 8;
      if (this.matches(drag.key, this.object)) return this.place(drag.key, t);
      return false;
    }
    if (pointer === 'move') return false;
    if (this.phase === 'selected' && this.cue && hands[0] && this.matches(this.cue, palm(hands[0])))
      return this.place(this.cue, t);

    const entrants = pointer ? hands : this.gate.allow(t, hands, (h) => !!this.pick(h, false));
    for (const hand of entrants) {
      const key = this.pick(hand, !!pointer);
      if (!key) continue;
      this.cue = key;
      this.object = this.pieces[key];
      this.phase = 'carrying';
      this.drag = { key, start: palm(hand), owner: hand.id, last: t, lost: false, moved: false };
      break;
    }
    return false;
  }
}
