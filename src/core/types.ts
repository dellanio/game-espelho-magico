import type { Side } from '../tracking/protocol';

export interface Vec2 {
  x: number;
  y: number;
}

export interface Vec3 extends Vec2 {
  z: number;
}

export interface Size {
  width: number;
  height: number;
}

/** Mão em pixels da tela, já espelhada como a pessoa se vê. */
export interface Hand {
  id: number;
  side: Side;
  /** Pontos suavizados: servem para desenhar e para gestos lentos. */
  points: Vec3[];
  /** Os mesmos pontos sem filtro: o golpe não pode esperar a suavização. */
  raw: Vec3[];
  /** Distância do punho à base do dedo médio: a régua para comparar movimentos perto ou longe da câmera. */
  size: number;
}

export interface HandFrame {
  time: number;
  hands: Hand[];
}

export const distance = (a: Vec2, b: Vec2): number => Math.hypot(a.x - b.x, a.y - b.y);
