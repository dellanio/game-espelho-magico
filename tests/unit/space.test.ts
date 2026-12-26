import { windows, screen } from './windows';
import { test, expect } from 'vitest';
import { fit, free, Gate, fresh } from '../../src/game/space';
import { fakeHand } from '../../src/dev/fakeHand';
test('folga ao redor de cada nuvem nas dez janelas', () => {
  for (const [w, h] of windows)
    for (const pos of [0.5, 0.32, 0.68]) {
      const v = screen(w, h),
        m = Math.min(w, h);
      const box = fit(v, pos, 0.68, 0.64, 0.42);
      expect(free(v, box)).toBe(true);
      expect(box.w).toBeGreaterThanOrEqual(m * 0.64 * 0.75 - 0.001);
    }
});
test('entrada coberta, mão parada, perda com nova identidade, saída e retorno', () => {
  const g = new Gate();
  const at = (x: number, id = 1) => fakeHand({ x, y: 0, id, size: 100 });
  const check = (t: number, x: number, id = 1) => g.allow(t, [at(x, id)], () => x < 200).length;
  expect(check(0, 0)).toBe(0);
  expect(check(11000, 24)).toBe(0);
  expect(check(11020, 25)).toBe(1);
  g.allow(11100, [], () => false);
  expect(check(11800, 120, 2)).toBe(0);
  expect(check(11850, 210, 2)).toBe(0);
  expect(check(11900, 120, 2)).toBe(1);
  g.allow(12000, [], () => false);
  expect(check(13001, 120, 3)).toBe(1);
  expect(fresh(100, 600)).toBe(true);
  expect(fresh(100, 601)).toBe(false);
});
test('mão encostada durante a chegada, perdida só na primeira leitura da espera', () => {
  const gate = new Gate(),
    h = fakeHand({ x: 0, y: 0 });
  gate.observe(310, [h], () => true);
  gate.observe(390, [], () => true);
  gate.allow(400, [], () => true);
  expect(gate.allow(600, [h], () => true)).toHaveLength(0);
});
