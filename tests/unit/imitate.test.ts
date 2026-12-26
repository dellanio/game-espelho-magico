import { expect, test } from 'vitest';
import { fakeHand } from '../../src/dev/fakeHand';
import { Imitate } from '../../src/game/imitate';

const palm = (x: number, y = 0, id = 1, size = 100) => fakeHand({ x, y, size, id });

for (const duration of [1000, 5000]) {
  for (const direction of [1, -1]) {
    test('subida e aceno ' + direction + ' em ' + duration + ' ms', () => {
      const g = new Imitate();
      const hand = (x: number, y: number) =>
        fakeHand({
          x: 300 + direction * x,
          y: 300 - y,
          size: 100,
          side: direction === 1 ? 'left' : 'right',
          pose: duration === 5000 ? 'fist' : undefined,
        });
      for (let i = 0; i <= 50; i++) {
        expect(g.step((i * duration) / 50, [hand(0, i)])).toBe(i === 50);
      }
      expect(g.step(duration + 100, [hand(0, 90)])).toBe(false);
      g.step(duration + 3000, []);
      expect(g.cue).toBe('wave');
      const start = duration + 3100;
      for (let i = 0; i <= 74; i++) {
        expect(g.step(start + (i * duration) / 75, [hand(i <= 50 ? i : 100 - i, 0)])).toBe(false);
      }
      expect(g.step(start + duration, [hand(25, 0)])).toBe(true);
    });
  }
}
test('tremor, espera, perda, pausa e nova identidade não completam gestos', () => {
  const g = new Imitate();
  expect(g.step(0, [])).toBe(false);
  expect(g.step(100000, [palm(0)])).toBe(false);
  expect(g.step(100010, [palm(0, -10)])).toBe(false);
  expect(g.step(100020, [])).toBe(false);
  expect(g.step(100030, [palm(0, -80)])).toBe(false);
  expect(g.step(100040, [palm(0, -150, 2)])).toBe(false);
  g.resetView();
  expect(g.step(100050, [palm(0, -250, 2)])).toBe(false);
  g.advance(100060);
  g.step(100070, [palm(0)]);
  g.step(100080, [palm(60)]);
  g.step(100090, []);
  expect(g.step(100100, [palm(0)])).toBe(false);
  g.step(100110, [palm(60)]);
  expect(g.step(100120, [palm(0, 0, 2)])).toBe(false);
});
test('mãos independentes e medida proporcional, com uma resposta por vez', () => {
  const g = new Imitate();
  g.step(0, [palm(20), palm(75, 0, 2, 40)]);
  expect(g.step(100, [palm(20), palm(75, -20, 2, 40)])).toBe(true);
  expect(g.step(120, [palm(20, -70)])).toBe(false);
  g.repeat(180);
  expect(g.cue).toBe('raise');
  expect(g.step(200, [palm(20, -100)])).toBe(false);
});

test('o modo reduzido só troca poses, sem interpolação', async () => {
  const { pose } = await import('../../src/game/otter');
  const g = new Imitate();
  expect(pose(g, 0, true)).toBe(pose(g, 800, true));
  expect(pose(g, 900, true)).not.toBe(pose(g, 0, true));
  g.advance(1000);
  expect(pose(g, 1800, true)).toBe(pose(g, 2500, true));
  expect(pose(g, 1000, true)).toBe(pose(g, 3000, true));
  expect(pose(g, 1900, true)).not.toBe(pose(g, 3000, true));
});
