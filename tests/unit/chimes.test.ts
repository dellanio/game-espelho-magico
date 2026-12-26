import { test, expect } from 'vitest';
import { Chimes } from '../../src/game/chimes';
import { free, type Box } from '../../src/game/space';
import { screen, windows } from './windows';
import { fakeHand } from '../../src/dev/fakeHand';
const view = screen(1280, 720);
const ready = () => {
  const g = new Chimes(view, false);
  g.step(0, []);
  g.step(800, []);
  return g;
};
function hand(b: Box, id = 1, idx = 9, side: 'right' | 'left' = 'right') {
  const h = fakeHand({ x: 0, y: 0, id, side, size: 68, pose: idx === 0 ? 'fist' : undefined });
  const dx = b.x - h.points[idx].x,
    dy = b.y - h.points[idx].y;
  for (const p of h.points) {
    p.x += dx;
    p.y += dy;
  }
  return h;
}
test('discos e anel nas dez janelas nas duas posições', () => {
  for (const pair of windows)
    for (const center of [true, false]) {
      const v = screen(pair[0], pair[1]);
      const g = new Chimes(v, center);
      const [a, b, c] = g.pads.map((p) => p.box);
      expect(a.x + c.x).toBeCloseTo(v.width);
      expect(b.x).toBeCloseTo(v.width / 2);
      for (const box of [a, b, c]) expect(free(v, box), pair.join('x')).toBe(true);
      expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeGreaterThanOrEqual(Math.min(...pair) * 0.26 + 16);
    }
});
test('cada área com as duas mãos, palma, punho ou dedo, permanência de 60 segundos', () => {
  for (const side of ['left', 'right'] as const)
    for (const index of [9, 0, 8])
      for (let i = 0; i < 3; i++) {
        const g = ready(),
          p = g.pads[i],
          h = hand(p.box, 1, index, side);
        expect(g.step(900, [h])).toBe(['caracol', 'concha', 'flor'][i]);
        expect(g.phase).toBe('sounding');
        expect(g.step(60900, [h])).toBe(false);
        expect(p.level(60900)).toBe(1);
        g.step(61000, [hand({ ...p.box, y: 40 })]);
        expect(g.phase).toBe('ready');
        expect(p.level(61600)).toBe(0);
      }
});
test('simultâneas acendem as duas, sem nota adiada para a direita', () => {
  const g = ready();
  const [a, , b] = g.pads;
  const hands = [hand(b.box, 2), hand(a.box)];
  expect(g.step(900, hands)).toBe('caracol');
  expect(g.step(1700, hands)).toBe(false);
  expect(a.level(1700)).toBe(1);
  expect(b.level(1700)).toBe(1);
  expect(g.cue).toBe('caracol');
});
test('intervalo de 350 ms só atende uma mão que ficou, pausa esvazia a espera', () => {
  const g = ready(),
    [a, b, c] = g.pads;
  expect(g.step(900, [hand(a.box)])).toBe('caracol');
  expect(g.step(1100, [hand(b.box)])).toBe(false);
  expect(g.step(1249, [hand(b.box)])).toBe(false);
  expect(g.step(1250, [hand(b.box)])).toBe('concha');
  expect(g.step(1300, [hand(c.box)])).toBe(false);
  expect(g.step(1400, [])).toBe(false);
  expect(g.step(1800, [])).toBe(false);
  expect(g.step(2000, [hand(a.box)])).toBe('caracol');
  g.step(2100, [hand(b.box)]);
  g.pause();
  expect(g.step(3000, [hand(b.box)])).toBe(false);
  expect(g.step(5000, [hand({ ...b.box, x: b.box.x + 60 })])).toBe(false);
});
test('perder por 600 ms apaga sem repetir, 1,2 s permite nova nota', () => {
  const g = ready();
  const b = g.pads[0].box;
  expect(g.step(900, [hand(b)])).toBe('caracol');
  g.step(1200, []);
  expect(g.phase).toBe('sounding');
  g.step(1301, []);
  expect(g.phase).toBe('ready');
  expect(g.step(1500, [hand(b, 2)])).toBe(false);
  g.step(1600, []);
  expect(g.step(2700, [hand(b, 3)])).toBe('caracol');
});
test('tremor dentro dos 15% não rearma, saída e nova entrada sim', () => {
  const g = ready(),
    b = g.pads[0].box;
  const edge = (x: number) => {
    const h = hand(b);
    for (const p of h.points) {
      p.x = b.x + b.w / 2 / 1.15 + h.size * (0.095 + x);
      p.y = b.y;
    }
    return h;
  };
  expect(g.step(900, [edge(-0.01)])).toBe('caracol');
  for (const [i, x] of [0.09, -0.01, 0.149, -0.01, 0.151].entries())
    expect(g.step(1400 + i * 400, [edge(x)])).toBe(false);
  expect(g.step(3400, [edge(-0.01)])).toBe('caracol');
});
test('entradas distintas em leituras próximas aguardam em ordem enquanto houver contato', () => {
  const g = ready(),
    [a, b, c] = g.pads;
  expect(g.step(900, [hand(a.box)])).toBe('caracol');
  g.step(1000, [hand(b.box)]);
  const h = [hand(b.box), hand(c.box, 2)];
  g.step(1050, h);
  expect(g.step(1250, h)).toBe('concha');
  expect(g.step(1600, h)).toBe('flor');
});
test('segunda mão independente, toque curtíssimo visível e fila cancelada ao mudar o som', () => {
  const g = ready(),
    [a, b] = g.pads;
  g.pause();
  expect(g.step(900, [hand(a.box)])).toBe(false);
  expect(g.step(1200, [hand(a.box), hand(a.box, 2)])).toBe('caracol');
  g.releasePointer();
  expect(a.level(1300)).toBeGreaterThan(0.35);
  expect(a.level(2200)).toBe(0);
  expect(g.step(1320, [hand(b.box)])).toBe(false);
  g.cancelNotes();
  expect(g.step(1800, [hand(b.box)])).toBe(false);
});
