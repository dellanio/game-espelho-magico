import type { Hand, Vec2 } from '../core/types';

type Reference = Vec2 & { size: number; peak: number };
function palm(hand: Hand) {
  let x = 0,
    y = 0;
  for (const i of [0, 5, 9, 13, 17]) {
    x += hand.points[i].x;
    y += hand.points[i].y;
  }
  return { x: x / 5, y: y / 5 };
}

export class Imitate {
  cue: 'raise' | 'wave' = 'raise';
  phase: 'showing' | 'happy' = 'showing';
  since = 0;
  private origins = new Map<number, Reference>();

  resetView() {
    this.origins.clear();
  }

  repeat(now: number) {
    this.phase = 'showing';
    this.since = now;
    this.resetView();
  }

  advance(now: number) {
    this.cue = this.cue === 'raise' ? 'wave' : 'raise';
    this.repeat(now);
  }

  private moved(hand: Hand) {
    const { x, y } = palm(hand);
    const ref = this.origins.get(hand.id);
    if (!ref) {
      if (hand.size > 0) this.origins.set(hand.id, { x, y, size: hand.size, peak: 0 });
      return false;
    }
    // Sem prazo. Uma descida antes de tentar também oferece um novo ponto de partida.
    if (this.cue === 'raise') {
      ref.y = Math.max(ref.y, y);
      return ref.y - y >= ref.size / 2;
    }
    const dx = x - ref.x;
    if (Math.abs(ref.peak) >= ref.size / 2 && (ref.peak - dx) * Math.sign(ref.peak) >= ref.size / 4)
      return true;
    if (Math.abs(dx) > Math.abs(ref.peak)) ref.peak = dx;
    return false;
  }

  step(now: number, hands: Hand[]): boolean {
    if (this.phase === 'happy') {
      if (now - this.since >= 2300) this.advance(now);
      return false;
    }
    for (const id of this.origins.keys()) {
      if (!hands.some((hand) => hand.id === id)) this.origins.delete(id);
    }
    if (!hands.some((hand) => this.moved(hand))) return false;
    this.phase = 'happy';
    this.since = now;
    this.resetView();
    return true;
  }
}
