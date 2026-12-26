import { distance, type Hand, type Vec2 } from '../core/types';

const cues = ['raise', 'wave', 'lower', 'reach', 'circle'] as const;
export type Cue = (typeof cues)[number];

export const instructions: Record<Cue, string> = {
  raise: 'Levante uma mão.',
  wave: 'Acene, indo para o lado e voltando.',
  lower: 'Abaixe uma mão.',
  reach: 'Leve a mão para um dos lados.',
  circle: 'Faça uma roda com a mão.',
};

type Reference = Vec2 & { size: number; peak: number; arc: Vec2[] };
export function palm(hand: Hand) {
  let x = 0,
    y = 0;
  for (const i of [0, 5, 9, 13, 17]) {
    x += hand.points[i].x;
    y += hand.points[i].y;
  }
  return { x: x / 5, y: y / 5 };
}

// Pontos da câmera e da simulação já estão em coordenadas de tela.
export function pawPlacement(hand: Hand, shortestSide: number, reduced: boolean) {
  if (!(hand.size > 0)) return;
  const center = palm(hand);
  const wrist = hand.points[0];
  const tilt = Math.atan2(center.x - wrist.x, wrist.y - center.y);
  return {
    ...center,
    radius: Math.min(shortestSide * 0.15, Math.max(17, hand.size * 0.61)),
    tilt: reduced ? 0 : tilt,
  };
}

// Ao encher o buffer, removemos o ponto que menos altera a área.
// Assim, uma volta mais ampla ou amostrada com mais frequência não perde o início.
function compact(path: Vec2[]) {
  let smallest = Infinity,
    remove = 1;
  for (let i = 1; i < path.length - 1; i++) {
    const a = path[i - 1],
      b = path[i],
      c = path[i + 1];
    const area = Math.abs((a.x - b.x) * (c.y - b.y) - (a.y - b.y) * (c.x - b.x));
    if (area < smallest) {
      smallest = area;
      remove = i;
    }
  }
  path.splice(remove, 1);
}

// Uma roda pode ser oval ou incompleta. A área varrida separa a volta de um
// simples vai e vem. Experimentamos pontos de partida recentes, sem cronômetro.
function roundTrip(ref: Reference, point: Vec2) {
  const path = ref.arc;
  if (path.length && distance(path[path.length - 1], point) < ref.size * 0.12) return false;
  if (path.length >= 80) compact(path);
  path.push(point);
  let diameter = 0,
    twiceArea = 0;
  for (let i = path.length - 2; i >= 0; i--) {
    const a = path[i],
      b = path[i + 1];
    const chord = distance(a, point);
    diameter = Math.max(diameter, chord);
    twiceArea += (a.x - point.x) * (b.y - point.y) - (a.y - point.y) * (b.x - point.x);
    if (diameter >= ref.size * 0.55 && chord <= diameter * 0.66 && Math.abs(twiceArea) > 0.62 * diameter ** 2)
      return true;
  }
  return false;
}

export class Imitate {
  cue: Cue = 'raise';
  phase: 'showing' | 'happy' = 'showing';
  since = 0;
  demonstrationAt = 0;
  private origins = new Map<number, Reference>();

  releasePointer() {
    this.resetView();
  }

  resetView() {
    this.origins.clear();
  }

  repeat(now: number) {
    this.phase = 'showing';
    this.demonstrationAt = now;
    this.since = now;
    this.resetView();
  }

  advance(now: number) {
    this.cue = cues[(cues.indexOf(this.cue) + 1) % cues.length];
    this.repeat(now);
  }

  private moved(hand: Hand) {
    const { x, y } = palm(hand);
    if (!(hand.size > 0)) {
      this.origins.delete(hand.id);
      return false;
    }
    const ref = this.origins.get(hand.id);
    if (!ref) {
      this.origins.set(hand.id, { x, y, size: hand.size, peak: 0, arc: [{ x, y }] });
      return false;
    }
    // Sem prazo. Uma descida antes de tentar também oferece um novo ponto de partida.
    if (this.cue === 'raise') {
      ref.y = Math.max(ref.y, y);
      return ref.y - y >= ref.size / 2;
    }
    if (this.cue === 'lower') {
      ref.y = Math.min(ref.y, y);
      return y - ref.y >= ref.size / 2;
    }
    if (this.cue === 'circle') return roundTrip(ref, { x, y });
    const dx = x - ref.x;
    if (this.cue === 'reach') return Math.abs(dx) >= ref.size / 2;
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
