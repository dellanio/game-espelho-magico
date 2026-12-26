import { screen as withControls, windows } from './windows';
import { free } from '../../src/game/space';
import { describe, expect, it } from 'vitest';
import { fakeHand } from '../../src/dev/fakeHand';
import { touches, BubbleGame, type Bubble } from '../../src/game/bubbles';

const screen = { width: 1000, height: 600 };
const open = fakeHand({ x: 400, y: 200, size: 100 });
const circle = (x: number, y: number, radius = 3): Bubble => ({ x, y, radius });
const handAt = ({ x, y }: Bubble, id = 1) => fakeHand({ x, y, size: 55, id });
const away = fakeHand({ x: 20, y: 5, size: 25 });

describe('contato com área da mão', () => {
  it('inclui ponta, trecho entre articulações, centro da palma e punho', () => {
    for (const p of [
      [400, 200],
      [404, 245],
      [435, 335],
      [435, 395],
    ]) {
      expect(touches(open, circle(p[0], p[1]))).toBe(true);
    }
  });
  it('não preenche vazios nem inventa contato fora da mão', () => {
    expect(touches(open, circle(354, 202))).toBe(false);
    expect(touches(open, circle(500, 430))).toBe(false);
  });
  it('aceita esquerda e direita fechadas', () => {
    for (const side of ['left', 'right'] as const) {
      const fist = fakeHand({ x: 400, y: 200, size: 100, pose: 'fist', side });
      expect(touches(fist, circle(side === 'left' ? 365 : 435, 335))).toBe(true);
    }
  });
});

describe('uma bolha de cada vez', () => {
  it('espera sem limite, responde uma vez com duas mãos e respeita efeito e intervalo', () => {
    const game = new BubbleGame(screen);
    const first = game.bubble;
    expect(game.step(50000, [])).toBe(false);
    const both = [handAt(first), handAt(first, 2)];
    expect(game.step(50001, both)).toBe(true);
    expect(game.step(50001, both)).toBe(false);
    expect(game.phase).toBe('popping');
    game.step(50251, both);
    expect(game.phase).toBe('waiting');
    game.step(50850, both);
    expect(game.phase).toBe('waiting');
    expect(game.step(50851, both)).toBe(false);
    expect(game.phase).toBe('ready');
    expect(game.bubble.x).not.toBe(first.x);
    expect(game.step(55000, both)).toBe(false);
  });
  it('ao nascer coberta no centro, aguarda uma saída real, mesmo com perda de leitura', () => {
    const game = new BubbleGame(screen, true);
    const hand = [handAt(game.bubble)];
    expect(game.step(0, hand)).toBe(true);
    expect(game.step(1000, hand)).toBe(false);
    expect(game.step(1100, [])).toBe(false);
    expect(game.step(1200, hand)).toBe(false);
    expect(game.step(1300, [away])).toBe(false);
    expect(game.step(1400, hand)).toBe(true);
    expect(game.bubble.x).toBe(500);
  });
  it('mudar tamanho ou retomar não produz contato artificial', () => {
    const game = new BubbleGame(screen);
    game.resetView({ width: 360, height: 480 }, true);
    const { x, y, radius } = game.bubble;
    expect(x).toBe(180);
    expect(y + radius).toBeLessThan(480);
    expect(game.step(0, [handAt(game.bubble)])).toBe(false);
    game.step(1, [away]);
    expect(game.step(2, [handAt(game.bubble)])).toBe(true);
  });
  it('se os três lugares estiverem cobertos, não gera uma sequência automática', () => {
    const game = new BubbleGame(screen);
    const all = [300, 500, 700].map((x, i) => handAt({ ...game.bubble, x }, i));
    game.step(0, all);
    for (let i = 1; i < 5; i++) expect(game.step(i * 900, all)).toBe(false);
  });
});

it('perder a leitura exatamente no reaparecimento não libera novo toque no mesmo local', () => {
  const game = new BubbleGame(screen, true);
  const hand = [handAt(game.bubble)];
  expect(game.step(0, hand)).toBe(true);
  game.step(900, []);
  expect(game.step(950, hand)).toBe(false);
  game.step(1050, [away]);
  expect(game.step(1150, hand)).toBe(true);
});

it('sair da bolha antes de perder a leitura permite novo toque no centro', () => {
  const game = new BubbleGame(screen, true);
  const hand = [handAt(game.bubble)];
  game.step(0, hand);
  game.step(400, [away]);
  game.step(900, []);
  expect(game.step(950, hand)).toBe(true);
});

it('visita os nove setores da área útil sem cobrir os controles', () => {
  for (const [w, h] of windows) {
    const view = withControls(w, h);
    const g = new BubbleGame(view);
    const sectors = new Set<string>();
    for (let i = 0; i < 9; i++) {
      const { x, y, radius } = g.bubble;
      expect(free(view, { x, y, w: radius * 2, h: radius * 2 })).toBe(true);
      sectors.add([Math.floor(3 * x / w), Math.floor(3 * y / h)].join());
      expect(g.step(i * 1000, [handAt(g.bubble)])).toBe(true);
      g.releasePointer();
      g.step(i * 1000 + 900, []);
    }
    expect(sectors.size, w + 'x' + h).toBe(9);
  }
});

it('pula um canto ocupado e não dispara outra bolha com a mesma mão parada', () => {
  const g = new BubbleGame(screen);
  const hand = handAt({ x: 180, y: 138, radius: 66 });
  expect(g.step(0, [handAt(g.bubble, 2), hand])).toBe(true);
  g.step(900, [hand]);
  expect(g.bubble.x).toBe(500);
  expect(g.bubble.y).toBeLessThan(200);
  expect(g.step(1600, [hand])).toBe(false);
});
