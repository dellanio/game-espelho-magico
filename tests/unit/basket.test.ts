import { expect, test } from 'vitest';
import { Basket, order } from '../../src/game/basket';
import { free, type Box } from '../../src/game/space';
import { fakeHand } from '../../src/dev/fakeHand';
import { palm } from '../../src/game/imitate';
import { screen, windows } from './windows';
const view = screen(1280, 720);
function hand(b: Box, id = 1, side: 'left' | 'right' = 'left', index = -1) {
  const h = fakeHand({ id, x: 0, y: 0, size: 62, side, pose: index === 0 ? 'fist' : undefined });
  const { x, y } = index < 0 ? palm(h) : h.points[index];
  for (const p of h.points) {
    p.x += b.x - x;
    p.y += b.y - y;
  }
  return h;
}
function ready(i = 0) {
  const g = new Basket(view, false);
  g.index = i;
  g.step(3000, []);
  return g;
}
test('zonas, simetria, espaço e alcance em dez janelas', () => {
  for (const [w, h] of windows)
    for (const center of [false, true]) {
      const v = screen(w, h),
        g = new Basket(v, center);
      expect(g.left.x + g.right.x).toBeCloseTo(w);
      for (const b of [g.left, g.right, g.origin, ...g.end])
        expect(free(v, b), [w, h, b.x, b.y].join(' ')).toBe(true);
      for (const b of [g.left, g.right]) {
        expect(g.accepts(b, g.origin)).toBe(false);
        expect(g.accepts(b, b)).toBe(true);
        expect(
          Math.abs(b.x - g.origin.x) >= (b.w + g.origin.w) / 2 + 16 ||
            b.y - g.origin.y >= (b.h + g.origin.h) / 2 + 16,
        ).toBe(true);
      }
    }
});
test('tocar com punho, palma ou dedo de cada lado basta, a mão mais próxima fica com o objeto', () => {
  for (const side of ['left', 'right'] as const)
    for (const i of [-1, 0, 8]) {
      const g = ready();
      g.step(3010, [hand(g.origin, 1, side, i)]);
      expect(g.phase).toBe('carrying');
      g.step(3340, [hand(g.left, 2), hand(g.origin)]);
      expect(g.phase).toBe('carrying');
    }
  const g = ready();
  g.step(3100, [hand({ ...g.origin, x: 670 }, 1), hand(g.origin, 2)]);
  expect(g.owner).toBe(2);
});
test('perda de 300 ms mantém, 500 solta, só volta após três segundos e preserva os controles', () => {
  const g = ready();
  g.step(3050, [hand(g.origin)]);
  g.step(3500, [hand({ ...g.origin, x: 0, y: 0 })]);
  expect(free(view, g.object)).toBe(true);
  g.step(3800, []);
  expect(g.phase).toBe('carrying');
  g.step(4000, []);
  expect(g.phase).toBe('ready');
  g.step(6899, []);
  expect(g.phase).toBe('ready');
  g.step(7000, []);
  expect(g.phase).toBe('returning');
  g.repeat(7050);
  g.advance(7100);
  g.step(7600, []);
  expect(g.object).toEqual(g.origin);
  expect(g.hint).toBeUndefined();
});
test('passagem rápida, espera de 800 ms e dica única sem som ou troca de objeto', () => {
  const g = ready(2);
  g.step(3100, [hand(g.origin)]);
  for (const t of [3500, 4100, 4299]) expect(g.step(t, [hand(g.left)])).toBe(false);
  expect(g.phase).toBe('carrying');
  g.step(4300, [hand(g.origin)]);
  g.step(4400, [hand(g.left)]);
  expect(g.step(5200, [hand(g.left)])).toBe(false);
  expect(g.phase).toBe('returning');
  g.step(5800, [hand(g.origin)]);
  expect(g.hint).toBe(5800);
  g.step(7000, [hand(g.origin)]);
  expect(g.hint).toBeUndefined();
  expect(g.phase).toBe('ready');
  expect(g.index).toBe(2);
});
test('seis entregas, chegada da concha e despedida com cestas cheias, uma nota por vez', () => {
  const g = new Basket(view, false);
  let t = 0;
  expect(order).toEqual(['estrela', 'estrela', 'concha', 'concha', 'estrela', 'concha']);
  for (const [i, cue] of order.entries()) {
    expect(g.cue).toBe(cue);
    g.repeat(t + 10);
    g.advance(t + 30);
    t += i === 2 ? 1200 : 400;
    g.step(t - 1, []);
    expect(g.phase).toBe('arriving');
    g.step(t, []);
    g.step(t + 10, [hand(g.origin)]);
    expect(g.step(t + 310, [hand(g.target)])).toBe('cesta');
    g.advance(t + 350);
    g.repeat(t + 360);
    expect(g.step(t + 400, [])).toBe(false);
    t += 1710;
    g.step(t, []);
  }
  expect(g.phase).toBe('farewell');
  expect(g.index).toBe(6);
  g.repeat(t + 100);
  g.advance(t + 105);
  g.step(t + 5000, []);
  expect(g.finished).toBe(true);
});
test('pausa, giro, repetição e demonstração não perdem entregas', () => {
  const g = ready();
  g.step(3100, [hand(g.origin)]);
  g.pause(3200);
  expect(g.object).toEqual(g.origin);
  g.step(3800, []);
  g.step(3820, [hand(g.origin)]);
  g.resetView(screen(320, 480), true, 3900);
  expect(g.owner).toBeUndefined();
  expect(g.object).toEqual(g.origin);
  g.step(4500, []);
  g.step(4600, [hand(g.origin)]);
  g.repeat(4700);
  expect(g.index).toBe(0);
  g.step(5400, []);
  g.advance(5450);
  expect(g.phase).toBe('delivering');
  g.pause(5600);
  expect(g.index).toBe(1);
  g.step(6050, []);
  g.step(6070, [hand(g.origin)]);
  g.advance(6200);
  g.step(7800, []);
  expect(g.index).toBe(2);
});

test('outra identificação depois de meio segundo não pega sem se mover', () => {
  const g = ready();
  g.step(3100, [hand(g.origin)]);
  g.step(3610, []);
  g.step(3800, [hand(g.origin, 2)]);
  expect(g.phase).toBe('ready');
  g.step(3850, [hand({ ...g.origin, x: g.origin.x + 21 }, 2)]);
  expect(g.phase).toBe('carrying');
});

test('novo contato suspende a volta, mesmo antes de mover a palma', () => {
  const g = ready();
  g.step(3100, [hand(g.origin)]);
  g.step(3600, []);
  g.step(3700, [hand(g.origin, 2)]);
  g.step(7600, [hand(g.origin, 2)]);
  expect(g.phase).toBe('ready');
  g.step(10599, []);
  expect(g.phase).toBe('ready');
  g.step(10600, []);
  expect(g.phase).toBe('returning');
});
test('margens também no trajeto de repetir e avançar a partir dos cantos', () => {
  for (const [w, h] of windows) {
    const v = screen(w, h),
      g = new Basket(v, false);
    for (const x of [0, w * 0.5, w])
      for (const y of [0, h]) {
        g.from = { ...g.origin, x, y };
        for (const to of [g.left, g.right, g.origin])
          for (let i = 0; i <= 20; i++) expect(free(v, g.route(to, i / 20))).toBe(true);
      }
  }
});
