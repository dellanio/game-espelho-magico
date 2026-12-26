import { expect, test } from 'vitest';
import { fakeHand } from '../../src/dev/fakeHand';
import { Look } from '../../src/game/look';
const view = { width: 1000, height: 700 };

test('o peixe e a estrela aparecem no lado indicado e esperam sem mãos', () => {
  const g = new Look(view);
  expect(g.cue).toBe('left');
  expect(g.target.x).toBeLessThan(500);
  g.step(1400, []);
  expect(g.phase).toBe('pointing');
  g.step(1700, []);
  expect(g.phase).toBe('visible');
  g.step(90000, []);
  expect(g.phase).toBe('visible');
  g.repeat(90000);
  expect(g.cue).toBe('left');
  expect(g.phase).toBe('pointing');
  g.advance(90001);
  g.step(92000, []);
  expect(g.phase).toBe('visible');
  expect(g.target.x).toBeGreaterThan(500);
});
test('só responde a contato novo e a câmera não espelha de novo', () => {
  const g = new Look(view);
  const left = fakeHand({ ...g.target, size: 50, pose: 'fist' });
  const right = fakeHand({ ...g.target, x: 1000 - g.target.x, size: 60 });
  expect(g.step(1600, [left])).toBe(false);
  expect(g.step(3000, [left])).toBe(false);
  expect(g.step(3100, [right])).toBe(false);
  expect(g.step(3200, [left, left])).toBe(true);
  expect(g.step(3240, [left])).toBe(false);
  expect(g.phase).toBe('happy');
  g.step(6000, []);
  expect(g.cue).toBe('right');
  g.step(8000, []);
  expect(g.step(8200, [right])).toBe(true);
});
test('recalcula o destino ao girar e protege contra toque na retomada', () => {
  const g = new Look(view);
  g.step(2000, []);
  g.resetView({ width: 375, height: 667 });
  expect(g.target.x - g.target.radius).toBeGreaterThan(0);
  expect(g.step(2050, [fakeHand({ ...g.target })])).toBe(false);
  g.releasePointer();
  expect(g.step(2060, [fakeHand({ ...g.target })])).toBe(true);
});
