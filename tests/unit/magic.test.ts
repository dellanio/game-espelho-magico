import { expect, test } from 'vitest';
import { bubbleRipples, previewFrame } from '../../src/game/magic';
import { BubbleGame } from '../../src/game/bubbles';
import { fakeHand } from '../../src/dev/fakeHand';

test('as gotas aparecem no contorno, desaceleram e desaparecem antes da próxima bolha', () => {
  const start = bubbleRipples(0, false);
  const peak = bubbleRipples(175, false);
  const end = bubbleRipples(400, false);
  expect(start.alpha).toBe(0);
  expect(peak.alpha).toBeGreaterThan(0.6);
  expect(end.alpha).toBeLessThan(peak.alpha);
  expect(end.distance).toBeGreaterThan(peak.distance);
  expect(end.distance).toBeLessThan(1.65);
  expect(bubbleRipples(520, false).alpha).toBe(0);
  expect(bubbleRipples(150, true).alpha).toBe(0);
});

test('o efeito continua na espera sem novo toque nem alteração do intervalo', () => {
  const g = new BubbleGame({ width: 900, height: 600 });
  const hands = [fakeHand({ ...g.bubble })];
  expect(g.burstAge(9000)).toBeUndefined();
  expect(g.step(9000, hands)).toBe(true);
  expect(g.step(9300, hands)).toBe(false);
  expect(g.phase).toBe('waiting');
  expect(g.burstAge(9300)).toBe(300);
  expect(g.step(9850, hands)).toBe(false);
  expect(g.burstAge(9850)).toBeUndefined();
});

test('a mão da prévia se aproxima, toca e volta a esperar', () => {
  expect(previewFrame(0, false).reach).toBe(0);
  expect(previewFrame(1800, false).reach).toBe(1);
  expect(previewFrame(1960, false).burst).toBe(160);
  expect(previewFrame(3600, false).reach).toBe(0);
  expect(previewFrame(5600, false)).toEqual(previewFrame(0, false));
  expect(previewFrame(0, true)).toEqual(previewFrame(1980, true));
});

test('a pata estendida aponta para a estrela na prévia de Olhar junto', () => {
  const shoulder = { x: 142 + 49 * 1.04, y: 259 + 41 * 1.04 };
  // A ponta do dedo fica 12 unidades acima do eixo do braço.
  const finger = Math.atan2(-12, 123);
  for (const still of [false, true]) {
    const pose = previewFrame(1600, still);
    expect(pose.star).toBe(1);
    const target = Math.atan2(105 + pose.drift * 4 - shoulder.y, 290 - shoulder.x);
    expect(Math.abs(pose.point + finger - target)).toBeLessThan(0.04);
  }
});
