import { expect, test } from 'vitest';
import { fakeHand } from '../../src/dev/fakeHand';
import { Imitate, pawPlacement } from '../../src/game/imitate';
import { pose, pawPose } from '../../src/game/otter';

const cues = ['raise', 'wave', 'lower', 'reach', 'circle'] as const;
const at = (index: number) => {
  const g = new Imitate();
  for (let i = 0; i < index; i++) g.advance(0);
  return g;
};

test('cinco convites diferentes aguardam, repetem e voltam ao início', () => {
  const g = new Imitate();
  for (const cue of cues) {
    expect(g.cue).toBe(cue);
    g.step(90000, []);
    g.repeat(96000);
    expect(g.cue).toBe(cue);
    expect(g.since).toBe(96000);
    g.advance(97000);
  }
  expect(g.cue).toBe('raise');
});

for (const sign of [-1, 1])
  for (const size of [40, 100, 165]) {
    test('descer, estender e girar com qualquer mão, escala ' + size + ' e sentido ' + sign, () => {
      const h = (x: number, y: number) =>
        fakeHand({
          x: 330 + x * size * sign,
          y: 280 + y * size,
          side: sign > 0 ? 'left' : 'right',
          pose: sign > 0 ? 'fist' : undefined,
          size,
        });
      const g = at(2);
      expect(g.step(0, [h(0, 0)])).toBe(false);
      expect(g.step(5050, [h(0, 0.48)])).toBe(false);
      expect(g.step(8900, [h(0.04, 0.54)])).toBe(true);
      expect(g.step(9000, [h(0.1, 0.8)])).toBe(false);
      g.step(11200, []);
      expect(g.cue).toBe('reach');
      expect(g.step(12500, [h(0, 0)])).toBe(false);
      expect(g.step(13500, [h(0.7, 0.03)])).toBe(true);
      g.step(15800, []);
      expect(g.cue).toBe('circle');
      let hits = 0;
      for (let i = 0; i <= 30; i++) {
        const a = (i * Math.PI) / 15;
        if (g.step(16000 + i * 310, [h(0.56 * Math.cos(a), 0.34 * Math.sin(a))])) hits++;
      }
      expect(hits).toBe(1);
      g.step(30000, []);
      expect(g.cue).toBe('raise');
    });
  }

test('nem tremor, nem um aceno diagonal, nem duas metades separadas fazem uma roda', () => {
  const g = at(4);
  for (let i = 0; i < 200; i++) {
    const x = 20 * Math.sin(i / 9);
    expect(g.step(10 * i, [fakeHand({ x, y: x + 3 * Math.cos(i / 3), size: 40 })])).toBe(false);
  }
  for (const split of ['loss', 'change', 'pause', 'repeat']) {
    g.repeat(0);
    for (let i = 0; i <= 32; i++) {
      if (i === 16) {
        if (split === 'loss') g.step(1550, []);
        if (split === 'pause') g.resetView();
        if (split === 'repeat') g.repeat(1550);
      }
      const a = (i * Math.PI) / 16;
      const h = fakeHand({
        id: split === 'change' && i >= 16 ? 2 : 1,
        x: 60 * Math.cos(a),
        y: 60 * Math.sin(a),
        size: 100,
      });
      expect(g.step(i * 100, [h])).toBe(false);
    }
  }
});
test('dois movimentos simultâneos ficam separados por mão', () => {
  const g = at(4);
  for (let i = 0; i < 36; i++) {
    const t = (i * Math.PI) / 12;
    expect(
      g.step(20 * i, [
        fakeHand({ id: 1, x: 70 * Math.cos(t), y: 0 }),
        fakeHand({ id: 2, x: 0, y: 70 * Math.sin(t) }),
      ]),
    ).toBe(false);
  }
});

test('o desenho acompanha a direção do gesto e termina em uma posição estável', () => {
  for (const [i, cue] of cues.entries()) {
    const game = at(i);
    const point = (t: number, reduced = false) => pawPose(cue, pose(game, t, reduced));
    const start = point(0),
      end = point(5000);
    expect(point(50000)).toEqual(end);
    expect(point(0, true)).toEqual(point(130, true));
    expect(point(5000, true)).toEqual(end);
    if (cue === 'raise') expect(end.y).toBeLessThan(start.y - 50);
    if (cue === 'lower') expect(end.y).toBeGreaterThan(start.y + 50);
    if (cue === 'reach') expect(end.x).toBeGreaterThan(start.x + 45);
    if (cue === 'wave') {
      expect(point(1100).x).toBeGreaterThan(start.x + 45);
      expect(end).toEqual(start);
    }
    if (cue === 'circle') {
      const points = Array.from({ length: 31 }, (_, n) => point(n * 120));
      for (const axis of ['x', 'y'] as const) {
        const values = points.map((p) => p[axis]);
        expect(Math.max(...values) - Math.min(...values)).toBeGreaterThan(50);
      }
      expect(end.x).toBeCloseTo(start.x);
      expect(end.y).toBeCloseTo(start.y);
    }
  }
});

test('a patinha fica na palma já espelhada e deixa as pontas dos dedos à vista', () => {
  for (const side of ['left', 'right'] as const) {
    const h = fakeHand({ x: 740, y: 300, size: 80, side });
    const paw = pawPlacement(h, 720, false)!;
    expect(paw.x).toBeCloseTo(740 + (side === 'right' ? 1 : -1) * 34.24);
    expect(paw.y).toBeCloseTo(396.32);
    expect(paw.radius).toBeGreaterThan(34);
    expect(paw.radius).toBeLessThan(60);
    expect(pawPlacement({ ...h, size: 0 }, 720, false)).toBeUndefined();
    expect(pawPlacement({ ...h, size: 700 }, 320, false)!.radius).toBeLessThan(56);
    expect(pawPlacement(h, 720, true)!.tilt).toBe(0);
    expect(pawPlacement(fakeHand({ x: 740, y: 300, size: 80, side, pose: 'fist' }), 720, false)).toEqual(paw);
  }
});

test('a confirmação não faz a pata saltar no meio de um movimento', () => {
  const g = at(2);
  g.step(0, [fakeHand({ x: 0, y: 0 })]);
  const before = pose(g, 1100, false);
  expect(g.step(1100, [fakeHand({ x: 0, y: 90 })])).toBe(true);
  expect(pose(g, 1100, false)).toBe(before);
  expect(pose(g, 2100, false)).toBe(1);
});

test('uma roda ampla e lenta também funciona com muitos quadros', () => {
  const g = at(4);
  let hits = 0;
  for (let i = 0; i <= 720; i++) {
    const a = (2 * Math.PI * i) / 720;
    if (g.step(10 * i, [fakeHand({ size: 55, x: 168 * Math.sin(a), y: 150 * Math.cos(a) })])) hits++;
  }
  expect(hits).toBe(1);
});

test('a mesma volta de braço cabe em poucos ou muitos passos, mesmo com a mão pequena', () => {
  for (const steps of [30, 250, 480, 1600]) {
    const g = at(4);
    let first = -1;
    for (let i = 0; i <= steps; i++) {
      const a = (2 * Math.PI * i) / steps;
      if (g.step(i * 40, [fakeHand({ size: 40, x: 200 * Math.sin(a), y: 200 * Math.cos(a) })])) {
        first = i;
        break;
      }
    }
    expect(first).toBeGreaterThan(steps / 2);
  }
});
