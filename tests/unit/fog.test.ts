import { test, expect } from 'vitest';
import { Fog, animals, brush } from '../../src/game/fog';
import { fakeHand } from '../../src/dev/fakeHand';
import { touches } from '../../src/game/bubbles';
import { free } from '../../src/game/space';
import { screen, windows } from './windows';
const view = screen(1280, 720);
const hand = (x: number, y = 406, id = 1, size = 88) => fakeHand({ x, y, id, size });
function ready() {
  const g = new Fog(view, false);
  g.step(800, []);
  return g;
}
test('chegada coberta, movimento, perda, retomada e rotação mantêm os pontos', () => {
  const g = new Fog(view, false);
  g.repeat(0);
  g.advance(1);
  g.step(800, [hand(480)]);
  expect(g.phase).toBe('ready');
  g.step(30000, [hand(480)]);
  expect(g.cleared).toBe(0);
  g.step(30010, [hand(510)]);
  const n = g.cleared;
  expect(n).toBeGreaterThan(0);
  g.step(30100, []);
  g.step(30500, [hand(750, 406, 2)]);
  expect(g.cleared).toBe(n);
  g.resetView(screen(320, 568), true);
  expect(g.cloud.x).toBe(160);
  expect(g.cleared).toBe(n);
  g.step(30550, [hand(160, 350, 1, 40)]);
  expect(g.cleared).toBe(n);
});
test('só o animal conta, faixa de convite menor que dez por cento, varredura de 88 px nos dois sentidos', () => {
  const g = ready();
  for (const cue of animals) {
    expect(g.cue).toBe(cue);
    expect(g.invited / g.area).toBeLessThanOrEqual(0.1);
    for (const cell of g.cells) if (!cell.body) g.clean(cell);
    expect(g.fraction).toBe(0);
    const { x } = g.cloud;
    for (const side of ['left', 'right'] as const) {
      const h = fakeHand({ x: x - 135, y: 405, size: 88, side });
      const k = fakeHand({ x: x + 135, y: 405, size: 88, side });
      g.step(850, [h]);
      expect(g.phase).toBe('ready');
      expect(g.step(880, [k])).toBe('nevoa');
      expect(g.step(890, [k])).toBe(false);
      expect(g.cells.filter((c) => Math.abs(c.v) < 0.02 && Math.abs(c.u) < 0.25).every((c) => c.clean)).toBe(
        true,
      );
      g.repeat(0);
      g.step(800, []);
    }
    g.advance(1000);
    g.advance(1100);
    g.step(1700, []);
    g.step(2500, []);
  }
});
test('mão parada em qualquer ponto da malha não completa, dois lados, quatro bichos', () => {
  const g = ready();
  for (const cue of animals) {
    expect(g.cue).toBe(cue);
    const cells = g.cells.filter((c) => c.body && !c.eye);
    const step = 7.2;
    for (const side of ['left', 'right'] as const) {
      const h = fakeHand({ x: 0, y: 0, size: 88, side });
      const stamp = Array.from({ length: 100 * 100 }, (_, i) =>
        Number(
          touches(h, {
            x: ((i % 100) - 50) * step,
            y: (Math.floor(i / 100) - 50) * step,
            radius: brush(88, 720),
          }),
        ),
      );
      const offsets = cells.map((c) => Math.round(c.u * 64 + 0.5) + 100 * Math.round(c.v * 42 + 0.5));
      let max = 0;
      for (let x = -36; x <= 36; x++)
        for (let y = -46; y <= 24; y++) {
          let count = 0;
          for (const offset of offsets) count += stamp[5050 + offset - x - y * 100] || 0;
          max = Math.max(max, count);
        }
      expect(max / cells.length, cue).toBeLessThan(0.6);
    }
    g.advance(900);
    g.step(5500, []);
    g.step(6100, []);
    g.step(6900, []);
  }
});
test('espera, repetir, avançar, cinco segundos de despedida e fim', () => {
  const g = ready();
  for (let i = 0; i < 4; i++) {
    const t = 800 + 6000 * i;
    g.repeat(t);
    expect(g.phase).toBe('arriving');
    g.step(t + 800, []);
    g.advance(t + 800);
    expect(g.phase).toBe('found');
    g.step(t + 3399, []);
    expect(g.phase).toBe('found');
    g.step(t + 3400, []);
    expect(g.phase).toBe('leaving');
    g.advance(t + 3500);
    g.repeat(t + 3600);
    g.step(t + 4000, []);
  }
  expect(g.phase).toBe('farewell');
  g.advance(26000);
  g.repeat(27000);
  g.step(27799, []);
  expect(g.finished).toBe(false);
  g.step(27800, []);
  expect(g.finished).toBe(true);
});
test('nas dez janelas cada figura cabe com e sem centralização', () => {
  for (const [w, h] of windows)
    for (const center of [true, false]) {
      const v = screen(w, h),
        g = new Fog(v, center);
      for (let i = 0; i < 4; i++) {
        expect(free(v, g.cloud)).toBe(true);
        if (center) expect(g.cloud.x).toBeCloseTo(w / 2);
        const t = i * 1520;
        expect(g.cue).toBe(animals[i]);
        g.step(t + 800, []);
        g.advance(t + 900);
        g.advance(t + 920);
        g.step(t + 1520, []);
      }
      expect(free(v, g.group)).toBe(true);
    }
});
test('dedos, punho, palma e mão fechada dos dois lados limpam sem avanço por tempo', () => {
  for (const side of ['left', 'right'] as const)
    for (const pose of [undefined, 'fist'] as const)
      for (const index of [0, 8, 9]) {
        const g = ready();
        const h = fakeHand({ x: 0, y: 0, side, pose, size: 45 });
        const dx = 640 - h.points[index].x,
          dy = g.cloud.y - h.points[index].y;
        for (const p of h.points) {
          p.x += dx;
          p.y += dy;
        }
        g.step(900, [h]);
        expect(g.fraction).toBeGreaterThan(0);
        const p = g.fraction;
        g.step(90000, [h]);
        expect(g.fraction).toBe(p);
      }
  const g = ready();
  g.step(900, [hand(500), hand(760, 406, 2)]);
  expect(g.step(950, [hand(660), hand(580, 406, 2)])).toBe('nevoa');
});
test('mão parada de 88 px entre as células da malha no cavalo-marinho', () => {
  const g = ready();
  for (const t of [1000, 3000]) {
    g.advance(t);
    g.advance(t + 100);
    g.step(t + 700, []);
    g.step(t + 1500, []);
  }
  expect(g.cue).toBe('cavalo-marinho');
  const h = hand(g.cloud.x + 15.6, g.cloud.y - 66);
  expect(g.step(5000, [h])).toBe(false);
  expect(g.fraction).toBeLessThan(0.6);
});

test('a própria limpeza leva à próxima figura sem botão nem nova mão', () => {
  const g = ready();
  g.step(900, [hand(490)]);
  expect(g.step(950, [hand(790)])).toBe('nevoa');
  g.step(3549, []);
  expect(g.phase).toBe('found');
  g.step(3550, []);
  expect(g.phase).toBe('leaving');
  g.step(4150, []);
  expect(g.cue).toBe('tartaruga');
  expect(g.cleared).toBe(0);
  g.step(4950, []);
  expect(g.phase).toBe('ready');
});
