import { expect, test } from 'vitest';
import { heartOpacity, pose } from '../../src/game/otter';
import { Imitate } from '../../src/game/imitate';

test('o coração aparece uma vez, permanece e desaparece antes do próximo convite', () => {
  const values = Array.from({ length: 231 }, (_, i) => heartOpacity(i * 10));
  expect(values[0]).toBe(0);
  expect(values[30]).toBe(1);
  expect(values[170]).toBe(1);
  expect(values[230]).toBe(0);
  const variation = values.slice(1).reduce((sum, x, i) => sum + Math.abs(x - values[i]), 0);
  expect(variation).toBeCloseTo(2);
});
test('o fim de cada demonstração permanece estável sem repetir sozinho', () => {
  const g = new Imitate();
  for (const t of [0, 90000]) {
    expect(pose(g, t + 3000, false)).toBe(pose(g, t + 80000, false));
    g.advance(90000);
  }
});
