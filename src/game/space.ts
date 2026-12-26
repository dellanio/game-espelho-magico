import type { Hand, Size, Vec2 } from '../core/types';
import { palm } from './imitate';

export interface View extends Size {
  blocked?: Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>[];
}
export interface Box extends Vec2 {
  w: number;
  h: number;
}
export const fresh = (last: number, now: number) => now - last <= 500;
const gap = 16;
export function free(v: View, b: Box) {
  const left = b.x - b.w / 2 - gap,
    right = b.x + b.w / 2 + gap,
    top = b.y - b.h / 2 - gap,
    bottom = b.y + b.h / 2 + gap;
  return (
    left >= -1e-6 &&
    top >= -1e-6 &&
    right <= v.width + 1e-6 &&
    bottom <= v.height + 1e-6 &&
    !v.blocked?.some((r) => left < r.right && right > r.left && top < r.bottom && bottom > r.top)
  );
}
export const reflect = (v: View, b: Box) => ({ ...b, x: v.width - b.x });
/** Frações do quadro para o centro, do lado menor para as dimensões. */
export function fit(v: View, rx: number, ry: number, rw: number, rh = rw, pair = false): Box {
  const m = Math.min(v.width, v.height);
  const landscape = v.width >= v.height;
  const clamp = (x: number, l: number, r: number) => Math.max(l, Math.min(r, x));
  for (let i = 0; i <= 10; i++) {
    const w = rw * m * (1 - i / 40),
      h = rh * m * (1 - i / 40);
    const dx = w / 2 + gap,
      dy = h / 2 + gap;
    const x = clamp(v.width * rx, dx, v.width - dx),
      y = clamp(v.height * ry, dy, v.height - dy);
    const candidates = [{ x, y, w, h }];
    for (const r of v.blocked ?? []) {
      const edge = x < v.width / 2 ? r.right + dx + 0.01 : r.left - dx - 0.01;
      const mirror = v.width - r.left + dx + 0.01;
      if (landscape) {
        candidates.push({ x: edge, y, w, h });
        if (pair) candidates.push({ x: mirror, y, w, h });
      }
    }
    for (const r of v.blocked ?? [])
      candidates.push({ x, y: r.top - dy - 0.01, w, h }, { x, y: r.bottom + dy + 0.01, w, h });
    for (const b of candidates) {
      if (Math.abs(b.x - x) > v.width * 0.18 || Math.abs(b.y - y) > m * 0.27) continue;
      if (pair && (b.x * 2 + w + gap > v.width || !free(v, reflect(v, b)))) continue;
      if (free(v, b)) return b;
    }
  }
  return { x: v.width * rx, y: v.height * ry, w: rw * m * 0.75, h: rh * m * 0.75 };
}

/** Uma perda breve não equivale a levantar a mão. O tempo já vem no ritmo da sessão. */
export class Gate {
  private first = true;
  private contacts = new Map<number, { last: number; anchor?: Vec2; lost: boolean }>();
  reset(covered = true) {
    this.first = covered;
    this.contacts.clear();
  }
  // Observar também durante a chegada evita confundir uma falha de um quadro com uma nova mão.
  observe(t: number, hands: Hand[], inside: (h: Hand) => boolean) {
    this.first = true;
    this.allow(t, hands, inside);
    this.first = true;
  }
  lose(id: number, last: number) {
    this.contacts.set(id, { last, lost: true });
  }
  allow(t: number, hands: Hand[], inside: (hand: Hand) => boolean, exitOnly = false) {
    const result: Hand[] = [];
    for (const [id, state] of this.contacts) {
      const hand = hands.find((h) => h.id === id);
      if (!hand) state.lost = true;
      if ((!hand && t - state.last > 1000) || (hand && !inside(hand))) this.contacts.delete(id);
    }
    for (const hand of hands) {
      if (!inside(hand)) continue;
      const previous = this.contacts.get(hand.id);
      const missing = Array.from(this.contacts).find(([, s]) => s.lost && t - s.last <= 1000);
      const p = palm(hand);
      let anchor = previous?.anchor;
      if (this.first || (previous?.lost && t - previous.last <= 1000) || (!previous && missing)) {
        anchor = p;
        if (!previous && missing) this.contacts.delete(missing[0]);
      } else if (previous?.lost) anchor = undefined;
      if (anchor && !exitOnly && Math.hypot(anchor.x - p.x, anchor.y - p.y) >= 0.25 * hand.size - 0.00001)
        anchor = undefined;
      this.contacts.set(hand.id, { last: t, anchor, lost: false });
      if (!anchor) result.push(hand);
    }
    this.first = false;
    return result;
  }
}

/** Projeta o centro na posição livre mais próxima sem encolher o objeto da mão. */
export function constrain(v: View, b: Box, prefer?: (p: Vec2) => boolean) {
  const dx = b.w / 2 + gap + 0.01,
    dy = b.h / 2 + gap + 0.01;
  const xs = [Math.max(dx, Math.min(v.width - dx, b.x))],
    ys = [Math.max(dy, Math.min(v.height - dy, b.y))];
  for (const r of v.blocked ?? []) {
    xs.push(r.left - dx, r.right + dx);
    ys.push(r.top - dy, r.bottom + dy);
  }
  let best = { ...b, x: v.width / 2, y: v.height / 2 },
    d = Infinity;
  for (const x of xs)
    for (const y of ys) {
      const p = { ...b, x, y };
      // Se um setor inteiro estiver bloqueado, ainda vale a posição livre mais próxima.
      const penalty = prefer && !prefer(p) ? v.width ** 2 + v.height ** 2 : 0;
      const delta = (x - b.x) ** 2 + (y - b.y) ** 2 + penalty;
      if (delta < d && free(v, p)) {
        best = p;
        d = delta;
      }
    }
  return best;
}
export function between(a: Box, b: Vec2, t: number) {
  const p = Math.min(1, Math.max(0, t));
  return { ...a, x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p };
}
