import type { Hand, Vec3 } from '../core/types';
import type { Side } from '../tracking/protocol';

export interface FakeHandOptions {
  id?: number;
  /** Onde fica a ponta do indicador (com a mão aberta ou em pinça). */
  x: number;
  y: number;
  size?: number;
  /** Distância polegar-indicador em tamanhos de mão. */
  gap?: number;
  side?: Side;
  pose?: 'fist' | 'thumbsUp' | 'corner';
}

/** Posições dos 21 pontos em tamanhos de mão, relativas à ponta do indicador, com a palma para a câmera. */
const OPEN: readonly (readonly [number, number])[] = [
  [0.35, 1.95],
  [0.0, 1.75], [-0.25, 1.45], [-0.4, 1.15], [-0.5, 0.9],
  [0.12, 1.0], [0.06, 0.6], [0.03, 0.3], [0, 0],
  [0.35, 0.95], [0.35, 0.5], [0.35, 0.2], [0.35, -0.08],
  [0.56, 1.0], [0.6, 0.6], [0.62, 0.33], [0.64, 0.08],
  [0.76, 1.12], [0.84, 0.85], [0.89, 0.65], [0.93, 0.45],
];
const KNUCKLES = [5, 9, 13, 17];
const THUMB = { fist: [0.25, 0.75], thumbsUp: [-0.25, -0.15], corner: [-0.95, 1.2] } as const satisfies Record<string, [number, number]>;

/** Mão sintética para testes e para o modo ?simulado. */
export function fakeHand({ id = 1, x, y, size = 120, gap = 1, side = 'right', pose }: FakeHandOptions): Hand {
  const shape = OPEN.map(([px, py]): [number, number] => [px, py]);
  if (pose) {
    for (const knuckle of KNUCKLES) {
      // No "L", o indicador continua esticado.
      if (pose === 'corner' && knuckle === 5) continue;
      const [kx, ky] = shape[knuckle]!;
      shape[knuckle + 1] = [kx, ky - 0.35];
      shape[knuckle + 2] = [kx, ky - 0.05];
      shape[knuckle + 3] = [kx, ky + 0.2];
    }
    shape[4] = [...THUMB[pose]];
  } else {
    const reach = Math.min(gap, 1);
    shape[4] = [-reach * 0.6, reach * 0.8];
  }
  shape[3] = [(shape[2]![0] + shape[4]![0]) / 2, (shape[2]![1] + shape[4]![1]) / 2];
  const flip = side === 'right' ? 1 : -1;
  const points = shape.map(([px, py]): Vec3 => ({ x: x + px * size * flip, y: y + py * size, z: 0 }));
  const scale = Math.hypot(points[0]!.x - points[9]!.x, points[0]!.y - points[9]!.y);
  return { id, side, points, raw: points, size: scale };
}
