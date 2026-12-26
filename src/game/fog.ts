import type { Hand } from '../core/types';
import { touches } from './bubbles';
import { fit, free, Gate, type View, type Box } from './space';

export const revealMs = 600;
const observeMs = 2000;
export const animals = ['peixe', 'tartaruga', 'cavalo-marinho', 'caranguejo'] as const;
export type Animal = (typeof animals)[number];
export const cols = 64,
  rows = 42;
type Cell = { u: number; v: number; body: boolean; clean: boolean; eye: boolean };
export function brush(size: number, m: number) {
  return Math.max(size * 0.2, 0.035 * m - size * 0.095);
}
// Uma máscara normalizada de cada adesivo. Coordenadas em centésimos do raio.
function shape(i: number, x: number, y: number) {
  const oval = (a: number, b: number, w: number, h: number) => ((x - a) / w) ** 2 + ((y - b) / h) ** 2 <= 1;
  const body = [
    () => oval(11, 4, 87, 80) || oval(-72, 4, 27, 67) || oval(0, -58, 43, 40),
    () => oval(-22, -4, 77, 78) || oval(54, -6, 45, 57) || oval(6, 59, 51, 40),
    () => oval(-15, -41, 79, 57) || oval(17, 33, 72, 67) || oval(57, -5, 41, 40),
    () => oval(0, 15, 87, 72) || oval(-67, -23, 32, 54) || oval(67, -23, 32, 54) || oval(0, -51, 60, 38),
  ][i]();
  const eye = [
    () => oval(47, -12, 33, 18),
    () => oval(57, -12, 29, 17),
    () => oval(-28, -44, 32, 17),
    () => oval(0, -48, 56, 14),
  ][i]();
  return { body, eye };
}
export class Fog {
  phase = 'arriving';
  since = 0;
  index = 0;
  get cue() {
    return animals[this.index];
  }
  finished = false;
  cells: Cell[] = [];
  cloud!: Box;
  group!: Box;
  trail?: Box;
  private m = 0;
  private gate = new Gate();
  private previous = new Map<number, Hand>();
  area = 0;
  invited = 0;
  cleared = 0;
  private revealed = 0;
  get fraction() {
    return this.revealed / (this.area - this.invited);
  }
  constructor(
    private view: View,
    private center: boolean,
  ) {
    this.arrive(0);
  }
  resetView(view: View, center: boolean) {
    this.view = view;
    this.center = center;
    this.m = Math.min(view.width, view.height);
    this.cloud = fit(view, center ? 0.5 : [0.5, 0.32, 0.68, 0.5][this.index], 0.68, 0.64, 0.42);
    this.group = fit(view, 0.5, 0.68, 0.88, 0.2);
    const m = this.m;
    const trail = { x: view.width / 2, y: view.height - 16 - 0.03 * m, w: 0.3 * m, h: 0.06 * m };
    this.trail =
      free(view, trail) && trail.y - 0.03 * m >= this.cloud.y + this.cloud.h / 2 + 16 ? trail : undefined;
    this.previous.clear();
    this.gate.reset();
  }
  private arrive(now: number) {
    this.phase = 'arriving';
    this.since = now;
    this.resetView(this.view, this.center);
    this.area = this.cleared = this.invited = this.revealed = 0;
    this.cells = Array.from({ length: cols * rows }, (_, i) => {
      const u = ((i % cols) + 0.5) / cols - 0.5,
        v = (Math.floor(i / cols) + 0.5) / rows - 0.5;
      const { body, eye } = shape(this.index, (u * 6400) / 19, (v * 4200) / 19);
      if (body) this.area++;
      if (eye && body) this.invited++;
      return { u, v, body, eye, clean: eye };
    });
  }
  clean(c: Cell) {
    if (c.clean) return;
    c.clean = true;
    this.cleared++;
    if (c.body) this.revealed++;
  }
  private stamp(h: Hand) {
    const { x, y, w, h: height } = this.cloud;
    const radius = brush(h.size, this.m);
    const p = h.points[9];
    for (const cell of this.cells) {
      if (cell.clean) continue;
      const a = x + cell.u * w,
        b = y + cell.v * height;
      if (Math.abs(a - p.x) > 2 * h.size + radius || Math.abs(b - p.y) > 2 * h.size + radius) continue;
      if (touches(h, { x: a, y: b, radius })) this.clean(cell);
    }
  }
  private wipe(h: Hand) {
    const old = this.previous.get(h.id);
    if (old) {
      const distance = Math.max(
        ...h.points.map((p, i) => Math.hypot(p.x - old.points[i].x, p.y - old.points[i].y)),
      );
      if (distance < 0.01) return;
      const steps = Math.ceil(distance / (0.032 * this.m));
      for (let j = 1; j < steps; j++) {
        const t = j / steps;
        this.stamp({
          ...h,
          size: old.size * (1 - t) + h.size * t,
          points: h.points.map((p, i) => ({
            ...p,
            x: old.points[i].x * (1 - t) + p.x * t,
            y: old.points[i].y * (1 - t) + p.y * t,
          })),
        });
      }
    }
    this.stamp(h);
  }
  pause() {
    this.previous.clear();
    this.gate.reset();
  }
  releasePointer() {
    this.previous.clear();
    this.gate.reset(false);
  }
  repeat(t: number) {
    if (this.phase === 'ready' || this.phase === 'found') this.arrive(t);
  }
  advance(t: number) {
    if (this.phase === 'ready') {
      this.pause();
      this.phase = 'found';
    } else if (this.phase === 'found') this.phase = 'leaving';
    else return;
    this.since = t;
  }
  step(t: number, hands: Hand[]): false | 'nevoa' {
    const age = t - this.since;
    if (this.phase === 'arriving' && age >= 800) {
      this.phase = 'ready';
      this.since = t;
    }
    if (this.phase === 'ready' || this.phase === 'arriving') {
      const { x, y, w, h } = this.cloud;
      const inside = (hand: Hand) =>
        hand.points.some(
          (p) =>
            ((p.x - x) / (w / 2 + brush(hand.size, this.m) + hand.size * 0.095)) ** 2 +
              ((p.y - y) / (h / 2 + brush(hand.size, this.m) + hand.size * 0.095)) ** 2 <=
            1,
        );
      if (this.phase === 'arriving') {
        this.gate.observe(t, hands, inside);
        return false;
      }
      const active = this.gate.allow(t, hands, inside);
      // Conservar a amostra anterior fora do alvo também, para travessias rápidas.
      const next = new Map<number, Hand>();
      for (const hand of hands) {
        if (active.includes(hand) || !inside(hand)) {
          this.wipe(hand);
          next.set(hand.id, hand);
        }
      }
      this.previous = next;
      if (this.fraction >= 0.6) {
        this.advance(t);
        return 'nevoa';
      }
    } else if (this.phase === 'found' && age >= revealMs + observeMs) this.advance(t);
    else if (this.phase === 'leaving' && age >= 600) {
      if (this.index < 3) {
        this.index++;
        this.arrive(t);
      } else {
        this.phase = 'farewell';
        this.since = t;
      }
    } else if (this.phase === 'farewell' && age >= 5000) this.finished = true;
    return false;
  }
}
