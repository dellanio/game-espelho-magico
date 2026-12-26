import { test, expect } from 'vitest';
import { Turns, pieces } from '../../src/game/turns';
import { free, type Box } from '../../src/game/space';
import { screen, windows } from './windows';
import { fakeHand } from '../../src/dev/fakeHand';
const view = screen(1280, 720);
const hand = (b: Box, id = 1) => fakeHand({ x: b.x, y: b.y, size: 60, id });
test('ordem fixa, uma mão nos dois lados, som só ao encaixar, despedida', () => {
  const g = new Turns(view, false);
  expect(pieces).toEqual(['casco', 'mastro', 'vela grande', 'vela pequena', 'bandeira', 'lontra']);
  for (let i = 0; i < 6; i++) {
    const t = i * 2100;
    expect(g.index).toBe(i);
    expect(g.cue).toBe(i % 2 ? 'right' : 'left');
    g.step(t + 800, []);
    expect(g.phase).toBe('ready');
    expect(g.step(t + 800, [hand(g.target)])).toBe(false);
    expect(g.phase).toBe('placing');
    expect(g.step(t + 1499, [])).toBe(false);
    expect(g.step(t + 1500, [])).toBe('vez');
    expect(g.step(t + 1501, [])).toBe(false);
    g.step(t + 2100, []);
  }
  expect(g.phase).toBe('farewell');
  g.repeat(12800);
  g.advance(12900);
  g.step(17599, []);
  expect(g.finished).toBe(false);
  g.step(17600, []);
  expect(g.finished).toBe(true);
});
test('lado apagado, dez minutos de espera, mão antecipada e duas juntas', () => {
  const g = new Turns(view, false);
  g.step(800, []);
  g.step(600800, [hand(g.other)]);
  expect(g.phase).toBe('ready');
  g.advance(600900);
  expect(g.step(601600, [])).toBe(false);
  g.step(602200, []);
  g.step(603000, [hand(g.target)]);
  g.step(603100, [hand({ ...g.target, x: g.target.x + 14 })]);
  expect(g.phase).toBe('ready');
  g.step(603200, [hand({ ...g.target, x: g.target.x + 16 }), hand(g.target, 2)]);
  expect(g.step(603900, [])).toBe('vez');
  g.step(604500, []);
  expect(g.index).toBe(2);
});
test('repetir e avançar só na espera, demonstração muda', () => {
  const g = new Turns(view, false);
  for (let i = 0; i < 6; i++) {
    const t = i * 3000;
    g.repeat(t + 300);
    g.advance(t + 500);
    g.step(t + 800, []);
    expect(g.phase).toBe('ready');
    g.repeat(t + 850);
    expect(g.phase).toBe('arriving');
    g.step(t + 1650, []);
    g.advance(t + 1650);
    g.repeat(t + 1800);
    g.advance(t + 1900);
    expect(g.step(t + 2350, [])).toBe(false);
    g.step(t + 2950, []);
    expect(g.index).toBe(i + 1);
  }
});
test('pausa e giro em cada momento, peça em trânsito termina em silêncio', () => {
  const g = new Turns(view, false);
  function rotate(t: number) {
    g.pause(t);
    g.resetView(screen(375, 812), true, t);
    g.resetView(view, false, t);
  }
  for (let i = 0; i < 6; i++) {
    const t = i * 1600;
    rotate(t);
    g.step(t + 800, []);
    rotate(t + 801);
    g.step(t + 810, []);
    expect(g.index).toBe(i);
    g.step(t + 820, [hand(g.target)]);
    rotate(t + 850);
    expect(g.step(t + 1510, [])).toBe(false);
    expect(g.index).toBe(i + 1);
  }
  rotate(9600);
  expect(g.phase).toBe('farewell');
});
test('dez janelas, círculo inteiro disponível, sem disputa com o barco ou botões', () => {
  for (const [w, h] of windows)
    for (const center of [false, true]) {
      const v = screen(w, h),
        g = new Turns(v, center);
      for (const b of [g.target, g.other, g.boat]) expect(free(v, b), [w, h, b.y].join(' ')).toBe(true);
      expect(g.boat.w).toBeGreaterThanOrEqual(0.27 * Math.min(w, h) - 0.01);
      const a = g.target,
        b = g.boat;
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual((a.w + b.w) / 2 + 16);
      g.step(800, []);
      g.step(850, [hand({ ...a, x: a.x + a.w / 2 })]);
      expect(g.phase).toBe('placing');
    }
});
test('perda breve ao acabar a chegada não monta sozinha, nem três mãos', () => {
  const g = new Turns(view, false);
  g.step(790, [hand(g.target)]);
  g.step(800, []);
  g.step(850, [hand(g.target, 2)]);
  expect(g.phase).toBe('ready');
  g.step(900, [hand(g.target, 1), hand(g.target, 2), hand(g.target, 3)]);
  expect(g.phase).toBe('ready');
  g.crowded(true);
  g.step(1000, []);
  g.crowded(false);
  g.step(1050, [hand(g.target)]);
  expect(g.phase).toBe('ready');
});
test('janela quadrada ainda separa o barco das duas peças', () => {
  const g = new Turns(screen(720, 720), true);
  expect(Math.hypot(g.target.x - g.boat.x, g.target.y - g.boat.y)).toBeGreaterThanOrEqual(
    (g.target.w + g.boat.w) / 2 + 16,
  );
});
test('a simulação depois de uma falha com três mãos continua jogável', () => {
  const g = new Turns(view, false);
  g.step(800, []);
  g.crowded(true);
  g.step(900, []);
  g.pause(910);
  g.resetView(view, false, 910);
  g.releasePointer();
  g.step(980, [hand(g.target)]);
  expect(g.phase).toBe('placing');
});
