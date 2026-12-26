import { expect, test } from 'vitest';
import type { Vec2 } from '../../src/core/types';
import { fakeHand } from '../../src/dev/fakeHand';
import { Shapes, shapes } from '../../src/game/shapes';
import { free } from '../../src/game/space';
import { screen, windows } from './windows';

const view = screen(1280, 720);
function hand(p: Vec2, id = 1, side: 'left' | 'right' = 'right', fist = false, index = 9) {
  const h = fakeHand({ x: 0, y: 0, id, size: 62, side, pose: fist ? 'fist' : undefined });
  const { x, y } = h.points[index];
  for (const point of h.points) {
    point.x += p.x - x;
    point.y += p.y - y;
  }
  return h;
}
test('os seis alvos ficam livres, separados e em ordens diferentes com os dois alcances', () => {
  for (const [w, h] of windows) for (const center of [true, false]) {
    const v = screen(w, h);
    const g = new Shapes(v, center);
    const boxes = shapes.flatMap((key) => [g.pieces[key], g.slots[key]]);
    for (const b of boxes) {
      expect(free(v, b), w + 'x' + h).toBe(true);
      expect(b.w).toBeGreaterThanOrEqual(44);
      for (const a of boxes) if (a !== b)
        expect(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y))).toBeGreaterThanOrEqual(b.w + 8);
    }
    for (const key of shapes) expect(g.pieces[key].x).not.toBe(g.slots[key].x);
  }
});
test('qualquer ordem, uma mão por vez, encaixe só na silhueta certa e fim automático', () => {
  const g = new Shapes(view, false);
  g.step(0, []);
  let t = 1000;
  for (const [i, key] of (['circulo', 'quadrado', 'triangulo'] as const).entries()) {
    const source = hand(g.pieces[key]);
    const other = hand(g.slots[key], 2);
    expect(g.step(t, [source, other])).toBe(false);
    expect(g.cue).toBe(key);
    expect(g.phase).toBe('carrying');
    const wrong = key === 'circulo' ? 'quadrado' : 'circulo';
    expect(g.step(t + 300, [other, hand(g.slots[wrong])])).toBe(false);
    expect(g.placed.size).toBe(i);
    expect(g.step(t + 700, [hand(g.slots[key])])).toBe(true);
    expect(g.step(t + 710, [source])).toBe(false);
    expect(g.placed.size).toBe(i + 1);
    g.step(t + 1800, []);
    t += 2000;
  }
  expect(g.phase).toBe('farewell');
  expect(g.finished).toBe(false);
  g.step(t + 5000, []);
  expect(g.finished).toBe(true);
});
test('qualquer parte da mão conduz a peça sem pinça, inclusive em arrasto lento', () => {
  for (const side of ['left', 'right'] as const) for (const fist of [true, false])
    for (const idx of [0, 8, 9]) {
      const g = new Shapes(view, false);
      const h = (p: Vec2) => hand(p, 1, side, fist, idx);
      g.step(1, []);
      g.step(10, [h(g.pieces.triangulo)]);
      expect(g.cue).toBe('triangulo');
      for (let t = 30; t <= 5030; t += 100) g.step(t, [h(g.pieces.triangulo)]);
      expect(g.step(5090, [h(g.slots.triangulo)])).toBe(true);
    }
});
test('perda, outra mão, pausa e rotação não completam um arrasto interrompido', () => {
  const g = new Shapes(view, false);
  g.step(0, []);
  g.step(5, [hand(g.pieces.circulo)]);
  g.step(15, [hand(g.slots.circulo)]);
  g.step(1500, []);
  g.step(1510, [hand(g.pieces.quadrado)]);
  g.step(1600, []);
  g.step(2300, [hand(g.slots.quadrado, 2)]);
  expect(g.step(2350, [hand(g.slots.quadrado)])).toBe(false);
  g.step(2400, [hand(g.pieces.quadrado)]);
  expect(g.phase).toBe('carrying');
  g.pause();
  g.resetView(screen(375, 667), true);
  g.step(8000, [hand(g.slots.quadrado)]);
  expect([...g.placed]).toEqual(['circulo']);
  expect(g.phase).toBe('ready');
});
test('uma mão já presente espera movimento e os controles respeitam a despedida', () => {
  const g = new Shapes(view, false);
  const rest = hand(g.pieces.circulo);
  for (const time of [0, 100, 30000]) g.step(time, [rest]);
  expect(g.phase).toBe('ready');
  g.step(30050, [hand({ ...g.pieces.circulo, x: g.pieces.circulo.x - 30 })]);
  expect(g.phase).toBe('carrying');
  g.repeat();
  expect(g.phase).toBe('ready');
  for (let t = 31000; t < 37000; t += 2000) {
    g.advance(t);
    g.step(t + 1000, []);
  }
  g.repeat();
  expect(g.phase).toBe('farewell');
});

test('uma falha curta não une dois pontos afastados nem confirma a peça na volta', () => {
  const g = new Shapes(view, false);
  g.step(0, []);
  g.step(50, [hand(g.pieces.quadrado)]);
  g.step(70, []);
  for (const t of [110, 140, 210]) expect(g.step(t, [hand(g.slots.quadrado)])).toBe(false);
  expect(g.placed.size).toBe(0);
  expect(g.phase).toBe('ready');
  g.step(230, [hand(g.pieces.quadrado)]);
  g.step(250, []);
  g.step(270, [hand(g.pieces.quadrado)]);
  expect(g.phase).toBe('carrying');
  expect(g.step(400, [hand(g.slots.quadrado)])).toBe(true);
});
