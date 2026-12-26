import { describe, expect, it } from 'vitest';
import { fakeHand } from '../../src/dev/fakeHand';
import { HandSmoother } from '../../src/tracking/handSmoother';
import { OneEuroFilter } from '../../src/tracking/oneEuro';
import type { RawHand } from '../../src/tracking/protocol';

const SCREEN = { width: 1280, height: 720 };
const STEP = 33;

/** Mão como o MediaPipe entrega: de 0 a 1, sem espelhar. A tela e o vídeo têm o mesmo tamanho. */
function rawHand(x: number, y: number, side: RawHand['side'] = 'right'): RawHand {
  const { points } = fakeHand({ x, y, size: 80, side });
  return { side, landmarks: points.map((p) => ({ x: 0.5 - (p.x - SCREEN.width / 2) / SCREEN.width, y: p.y / SCREEN.height, z: 0 })) };
}

/** Passa os quadros pelo suavizador; lista vazia é a mão sumida. Devolve os números de mão vistos. */
function ids(smoother: HandSmoother, frames: RawHand[][], start = 0): number[][] {
  return frames.map((hands, i) => smoother.update(hands, start + i * STEP, SCREEN, SCREEN).hands.map((h) => h.id));
}

describe('mão que some por alguns quadros', () => {
  it('volta com o mesmo número, mesmo tendo freado enquanto estava sumida', () => {
    const smoother = new HandSmoother();
    const down = [200, 200, 290, 380].map((y) => [rawHand(600, y)]);
    // Três quadros borrados; a mão reaparece parada, longe de onde o rumo dela apontava.
    const seen = ids(smoother, [...down, [], [], [], [rawHand(600, 420)], [rawHand(600, 420)]]);
    expect(new Set(seen.flat()).size).toBe(1);
  });

  it('duas mãos continuam sendo duas, e a que sumiu volta como ela mesma', () => {
    const smoother = new HandSmoother();
    const both = (y: number) => [rawHand(300, 300, 'left'), rawHand(900, y)];
    const seen = ids(smoother, [both(200), both(200), both(290), both(380), [rawHand(300, 300, 'left')], [rawHand(300, 300, 'left')], both(420), both(420)]);
    expect(seen[0]![0]).not.toBe(seen[0]![1]);
    expect(seen.at(-1)).toEqual(seen[0]);
  });

  it('mão que aparece do outro lado da tela, ou muito depois, é outra mão', () => {
    const far = new HandSmoother();
    const farIds = ids(far, [[rawHand(200, 300)], [rawHand(200, 300)], [], [rawHand(1100, 300)]]);
    expect(farIds.at(-1)![0]).not.toBe(farIds[0]![0]);
    const late = new HandSmoother();
    const first = ids(late, [[rawHand(600, 200)], [rawHand(600, 290)]]);
    const after = ids(late, [[rawHand(600, 500)]], 2000);
    expect(after[0]![0]).not.toBe(first[0]![0]);
  });
});

describe('suavização do desenho da mão', () => {
  let seed = 3;
  const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32) * 2 - 1;

  it('acompanha o movimento rápido: no máximo 8 px atrás numa descida de 300 px em 150 ms', () => {
    const filter = new OneEuroFilter();
    let worst = 0;
    for (let i = 0; i < 40; i++) {
      const t = i * 33;
      const u = Math.min(1, Math.max(0, (t - 330) / 150));
      const y = 300 * u * u * (3 - 2 * u);
      worst = Math.max(worst, Math.abs(y - filter.filter(y, t)));
    }
    expect(worst).toBeLessThan(8);
  });

  it('com a mão parada, treme menos de 1,2 px quando a leitura treme 3 px', () => {
    const filter = new OneEuroFilter();
    let sum = 0;
    let count = 0;
    for (let i = 0; i < 300; i++) {
      const value = filter.filter(500 + rand() * 3, i * 33);
      if (i > 30) {
        sum += (value - 500) ** 2;
        count++;
      }
    }
    expect(Math.sqrt(sum / count)).toBeLessThan(1.2);
  });
});
