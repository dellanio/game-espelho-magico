import type { Hand, Vec2 } from '../core/types';
import { constrain, type View } from './space';
import { BONES } from '../scene/bones';

export interface Bubble extends Vec2 {
  radius: number;
}

const PALM = [0, 1, 2, 5, 9, 13, 17];
export const POP_MS = 250;
const REST_MS = 600;
// Um passeio por toda a tela. O primeiro convite continua ao alcance curto.
const SLOTS = [
  [0.5, 0.55], [0.18, 0.23], [0.5, 0.19], [0.82, 0.23],
  [0.86, 0.5], [0.82, 0.79], [0.5, 0.82], [0.18, 0.79], [0.14, 0.5],
];

function nearSegment(c: Vec2, a: Vec2, b: Vec2, limit: number): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared
    ? Math.max(0, Math.min(1, ((c.x - a.x) * dx + (c.y - a.y) * dy) / lengthSquared))
    : 0;
  return Math.hypot(c.x - a.x - t * dx, c.y - a.y - t * dy) <= limit;
}

/** Dedos com espessura proporcional à mão e a área inteira da palma. */
export function touches({ points, size }: Hand, c: Bubble): boolean {
  const reach = c.radius + size * 0.095;
  if (BONES.some(([a, b]) => nearSegment(c, points[a], points[b], reach))) return true;
  let inside = false;
  let a = points[PALM[PALM.length - 1]];
  for (const idx of PALM) {
    const b = points[idx];
    if (nearSegment(c, a, b, reach)) return true;
    if (a.y > c.y !== b.y > c.y && c.x < ((b.x - a.x) * (c.y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
    a = b;
  }
  return inside;
}

export class BubbleGame {
  private slot = 0;
  private covered = false;
  private burstAt = 0;
  phase: 'ready' | 'popping' | 'waiting' = 'ready';
  bubble: Bubble;

  constructor(
    private view: View,
    private centered = false,
  ) {
    this.bubble = this.place(0);
  }

  private place(slot: number): Bubble {
    const { width, height } = this.view;
    const [u, v] = SLOTS[slot];
    const inside = (p: Vec2) =>
      Math.floor((3 * p.x) / width) === Math.floor(3 * u) &&
      Math.floor((3 * p.y) / height) === Math.floor(3 * v);
    // Na horizontal estreita, o rótulo da simulação ocupa parte do canto.
    const m = Math.min(width, height);
    let radius = m * 0.11;
    const place = () => constrain(this.view, { x: width * u, y: height * v, w: 2 * radius, h: 2 * radius }, inside);
    let center = place();
    if (!inside(center)) {
      radius = Math.max(22, m * 0.085);
      center = place();
    }
    return { x: center.x, y: center.y, radius };
  }

  resetView(view: View, centered: boolean, _now?: number, measuring = false): void {
    this.view = view;
    this.centered = centered;
    if (centered) this.slot = 0;
    this.bubble = this.place(this.slot);
    // Medir os botões ao abrir preserva a presença ou ausência da mão inicial.
    if (!measuring) this.covered = true;
    this.phase = 'ready';
  }

  private next(hands: Hand[]): void {
    const lastSlot = this.slot;
    const lastCovered = this.covered;
    for (let i = 0; i < (this.centered ? 1 : SLOTS.length); i++) {
      this.slot = this.centered ? 0 : (this.slot + 1) % SLOTS.length;
      this.bubble = this.place(this.slot);
      // Uma leitura perdida não prova que a mão saiu do alvo.
      this.covered = hands.length
        ? hands.some((h) => touches(h, this.bubble))
        : this.slot === lastSlot && lastCovered;
      if (!this.covered) break;
    }
    this.phase = 'ready';
  }

  /** Levantar o dedo no modo de toque é uma saída explícita. */
  releasePointer() {
    this.covered = false;
  }

  burstAge(now: number) {
    return this.phase === 'ready' ? undefined : now - this.burstAt;
  }

  /** true apenas no quadro em que a bolha foi tocada. */
  step(now: number, hands: Hand[]): boolean {
    if (this.phase !== 'ready') {
      if (hands.length) this.covered = hands.some((h) => touches(h, this.bubble));
      const age = now - this.burstAt;
      if (age >= POP_MS + REST_MS) this.next(hands);
      else if (age >= POP_MS) this.phase = 'waiting';
      return false;
    }
    if (!hands.length) return false;
    const contact = hands.some((h) => touches(h, this.bubble));
    const pop = contact && !this.covered;
    this.covered = contact;
    if (pop) {
      this.phase = 'popping';
      this.burstAt = now;
    }
    return pop;
  }
}
