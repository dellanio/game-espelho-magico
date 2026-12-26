import { expect, test } from 'vitest';
import { startRound } from '../../src/game/round';
test('o contrato mantém os três estados iniciais, o som e os controles do adulto', () => {
  for (const [key, phase, guide] of [
    ['bolhas', 'ready', false],
    ['imitar', 'showing', true],
    ['olhar', 'pointing', true],
  ] as const) {
    const round = startRound(key, { width: 1280, height: 720 }, false);
    expect(round.game.phase).toBe(phase);
    expect(round.controls).toBe(guide);
    expect(round.game.step(0, [])).toBe(false);
    expect(round.game.finished).toBeFalsy();
  }
});
