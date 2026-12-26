import { expect, test } from 'vitest';
import { fakeHand } from '../../src/dev/fakeHand';
import type { Vec2 } from '../../src/core/types';
import { palm } from '../../src/game/imitate';
import { free } from '../../src/game/space';
import { screen, windows } from './windows';
import { Butterflies, Painting, Aquarium, Garden, Feeding } from '../../src/game/nature';
import { Rabbits, Pet } from '../../src/game/room';

const view = screen(1280, 720);
const at = (p: Vec2, id = 1, fist = false) => {
  const h = fakeHand({
    x: 0,
    y: 0,
    size: 55,
    id,
    side: id === 1 ? 'left' : 'right',
    pose: fist ? 'fist' : undefined,
  });
  const center = palm(h);
  for (const point of h.points) {
    point.x += p.x - center.x;
    point.y += p.y - center.y;
  }
  return h;
};
const pos = { x: 600, y: 370 };

test('três pousos toleram tremor, sem som repetido por repouso nem pouso por perda', () => {
  const g = new Butterflies(view, false);
  g.step(0, []);
  g.step(1, [at(pos)]);
  g.step(550, []);
  expect(g.step(800, [at(pos)])).toBe(false);
  for (let i = 0; i < 3; i++) {
    const t = 1000 + 6000 * i;
    g.step(t, [at(pos)]);
    g.step(t + 800, [at({ ...pos, x: 611 })]);
    expect(g.phase).toBe('approaching');
    expect(g.step(t + 2000, [at(pos)])).toBeTruthy();
    expect(g.phase).toBe('landed');
    expect(g.step(t + 2200, [at(pos)])).toBe(false);
    g.step(t + 4500, [at(pos)]);
    g.step(t + 5100, [at(pos)]);
    expect(g.count).toBe(i + 1);
    g.step(t + 5200, []);
  }
  expect(g.phase).toBe('farewell');
  g.step(26000, []);
  expect(g.finished).toBe(true);
});

test('desenho muda de cor, apaga e interrompe o traço em pausa, troca de mão e perda', () => {
  const g = new Painting(view, false);
  g.step(0, [at(pos)]);
  g.step(50, [at({ x: 690, y: 330 })]);
  expect(g.stroke?.from.x).toBeCloseTo(pos.x);
  for (const blank of [() => g.pause(), () => g.step(260, []), () => g.step(300, [at(pos, 2)])]) {
    blank();
    g.step(350, [at({ x: 780, y: 270 })]);
    expect(g.stroke?.from).toEqual(g.stroke?.to);
  }
  g.step(700, [at(g.tools[2])]);
  expect(g.color).toBe(2);
  g.step(780, [at(g.tools[4])]);
  expect(g.color).toBe(4);
  expect(g.stroke).toBeUndefined();
});

test('jardim guarda flores na pausa e só completa com os três vasos', () => {
  const g = new Garden(view, false);
  for (const i of [1, 0, 2]) {
    const t = (i === 1 ? 0 : i === 0 ? 1 : 2) * 3000;
    g.step(t, []);
    const h = at(g.pots[i], 2, true);
    g.step(t + 50, [h]);
    for (let k = 1; k <= 15; k++) g.step(t + 50 + k * 100, [h]);
    expect(g.growth[i]).toBe(1);
    g.pause();
    expect(g.growth[i]).toBe(1);
  }
  expect(g.phase).toBe('farewell');
  g.step(14000, []);
  expect(g.finished).toBe(true);
});

test('os peixes seguem a mão e recebem uma porção por repouso', () => {
  const g = new Aquarium(view, false);
  const start = { ...g.fish[0] };
  const h = at(pos);
  g.step(0, [h]);
  g.step(400, [h]);
  expect(g.fish[0].x).toBeGreaterThan(start.x);
  expect(g.step(1200, [h])).toBeTruthy();
  expect(g.phase).toBe('feeding');
  expect(g.step(9000, [h])).toBe(false);
  g.step(9010, []);
  expect(g.phase).toBe('ready');
  expect(g.finished).toBe(false);
});

test('alimentar exige levar a mesma comida até o animal com a mesma mão', () => {
  const g = new Feeding(view, false);
  g.step(0, []);
  g.step(50, [at(g.food[1])]);
  g.step(140, [at(g.mouth, 2)]);
  expect(g.eaten.size).toBe(0);
  g.pause();
  for (const [i, k] of [1, 2, 0].entries()) {
    const t = i * 3000 + 500;
    g.step(t, []);
    g.step(t + 100, [at(g.food[k], 1, true)]);
    expect(g.step(t + 600, [at(g.mouth, 1, true)])).toBeTruthy();
    expect(g.step(t + 650, [at(g.mouth)])).toBe(false);
    g.step(t + 2300, []);
    expect(g.eaten.size).toBe(i + 1);
  }
  expect(g.phase).toBe('farewell');
});

test('a sala aceita posições do adulto sem encaixar dois coelhos no mesmo ponto', () => {
  const g = new Rabbits(view, false);
  g.beginLayout();
  g.mark({ x: 260, y: 300 });
  g.mark({ x: 260, y: 300 });
  expect(g.marking).toBe(1);
  g.mark({ x: 650, y: 480 });
  g.mark({ x: 990, y: 290 });
  expect(g.marking).toBe(-1);
  expect(g.spots[0].x).toBeCloseTo(260);
  for (const [i, k] of [2, 0, 1].entries()) {
    const t = 2000 * i;
    g.step(t, []);
    const h = [at(g.spots[k], 2, true)];
    expect(g.step(t + 10, h)).toBeTruthy();
    expect(g.step(t + 20, h)).toBe(false);
    g.step(t + 1700, []);
  }
  expect(g.phase).toBe('farewell');
});

test('gato aceita carinho, comida, novelo e sono. Reposicionar não dispara uma ação', () => {
  const g = new Pet(view, false);
  g.beginLayout();
  expect(g.step(10, [at(g.spots[0])])).toBe(false);
  g.mark(pos);
  expect(g.spots[0].x).toBeCloseTo(pos.x);
  for (const [i, phase] of ['purring', 'eating', 'playing', 'sleeping', 'purring'].entries()) {
    const t = i * 4000 + 100;
    g.step(t, []);
    const h = [at(i === 0 || i === 4 ? g.spots[0] : g.tools[i - 1])];
    g.step(t + 50, h);
    expect(g.phase).toBe(phase);
    expect(g.step(t + 150, h)).toBe(false);
  }
});

test('alvos cabem livres nas dez janelas, com os dois alcances', () => {
  for (const [w, h] of windows)
    for (const center of [false, true]) {
      const v = screen(w, h),
        cat = new Pet(v, center),
        feed = new Feeding(v, center);
      for (const group of [
        new Garden(v, center).pots,
        new Painting(v, center).tools,
        new Rabbits(v, center).spots,
        [...cat.tools, ...cat.spots],
        [...feed.food, feed.mouth],
      ]) {
        for (const b of group) {
          expect(free(v, b), [w, h, b.x, b.y, b.w].join()).toBe(true);
          expect(b.w).toBeGreaterThanOrEqual(44);
        }
      }
    }
});

test('uma mão que permanece sobre o gato não repete o som nem interrompe o descanso', () => {
  const g = new Pet(view, false);
  const h = [at(g.spots[0])];
  g.step(0, []);
  expect(g.step(10, h)).toBe(true);
  for (let i = 1; i < 40; i++) expect(g.step(10 + i * 100, h)).toBe(false);
  expect(g.phase).toBe('ready');
  g.step(4020, [at({ x: 82, y: 280 })]);
  expect(g.step(4100, h)).toBe(true);
});

test('soltar depois de um pouso não perde a borboleta e aguarda outro movimento', () => {
  const g = new Butterflies(view, false);
  const h = [at(pos)];
  g.step(0, h);
  g.step(720, h);
  g.step(1710, h);
  g.releasePointer();
  g.step(4000, []);
  expect(g.count).toBe(1);
  g.step(4080, h);
  g.step(4840, h);
  expect(g.step(5850, h)).toBe(true);
});

test('a parte cortada da câmera não atrai borboletas ou peixes nem ocupa a vez da outra mão', () => {
  const v = screen(375, 667);
  for (const game of [new Aquarium(v, false), new Butterflies(v, false)]) {
    for (const t of [0, 800, 1700, 2500]) {
      expect(game.step(t, [at({ x: -150 + t / 25, y: 305 })])).toBe(false);
      expect(game.phase).toBe('ready');
    }
    game.step(2650, [at({ x: -45, y: 305 }), at({ x: 155, y: 330 }, 2)]);
    expect(game.point?.x).toBeCloseTo(155);
  }
});

test('mudar a mão durante o pouso já prepara a próxima borboleta', () => {
  for (const move of [true, false]) {
    const g = new Butterflies(view, false);
    const h = [at(pos)];
    g.step(0, h);
    g.step(800, h);
    expect(g.step(1800, h)).toBe(true);
    const next = move ? [at({ x: 350, y: 390 })] : h;
    g.step(2150, move ? next : []);
    g.step(4000, next);
    g.step(4050, next);
    g.step(4900, next);
    expect(g.step(6000, next)).toBe(true);
  }
});

test('a segunda mão pode regar mesmo com a primeira fora do vaso ou sobre uma flor pronta', () => {
  const g = new Garden(view, false);
  g.step(0, [at(pos)]);
  for (let k = 0; k < 2; k++) {
    const other = at(k === 0 ? pos : g.pots[0]);
    for (let i = 1; i <= 15; i++) g.step(2000 * k + i * 100, [other, at(g.pots[k], 2)]);
    expect(g.growth[k]).toBe(1);
  }
});

test('o tremor entre tintas não faz a cor piscar nem repete o efeito', () => {
  const g = new Painting(screen(320, 480), false);
  const [a, b] = g.tools;
  const p = { x: (a.x + b.x) / 2, y: a.y };
  g.step(0, [at(a)]);
  for (let i = 1; i <= 35; i++) {
    expect(g.step(i * 45, [at({ ...p, x: p.x + (i % 2 ? 1 : -1) })])).toBe(false);
    expect(g.color).toBe(0);
  }
  expect(g.step(1700, [at(b)])).toBe(true);
  expect(g.step(1800, [at(a)])).toBe(false);
  expect(g.step(2110, [at(a)])).toBe(true);
});

test('uma só mão imóvel sobre dois esconderijos descobre um de cada vez', () => {
  const g = new Rabbits(screen(320, 480), false);
  g.beginLayout();
  for (const x of [65, 155, 245]) g.mark({ x, y: 250 });
  const h = [at({ x: 109, y: 250 })];
  g.step(0, []);
  expect(g.step(50, h)).toBe(true);
  expect(g.step(1130, h)).toBe(false);
  expect(g.found.size).toBe(1);
  g.step(1210, [at({ x: 180, y: 370 })]);
  expect(g.step(1310, [at(g.spots[1])])).toBe(true);
});
