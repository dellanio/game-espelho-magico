import { expect, test, vi, afterEach } from 'vitest';
import { BubbleSound, tones } from '../../src/game/sound';
afterEach(() => vi.unstubAllGlobals());
test('as seis respostas têm frequências, tempos e volumes controlados', () => {
  expect(tones).toEqual({
    nevoa: [392, 523, 0.6],
    cesta: [330, 262, 0.4],
    caracol: [262, 262, 0.9],
    concha: [330, 330, 0.9],
    flor: [392, 392, 0.9],
    vez: [330, 392, 0.5],
  });
});
test('uma voz com entrada e saída graduais, troca de nota e corte imediato ao silenciar ou sair', () => {
  const param = () => ({
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
    cancelAndHoldAtTime: vi.fn(),
  });
  const gain = param(),
    frequency = param();
  const createOscillator = vi.fn(() => ({
    start: vi.fn(),
    stop: vi.fn(),
    frequency,
    disconnect: vi.fn(),
    connect: vi.fn().mockReturnThis(),
  }));
  vi.stubGlobal(
    'AudioContext',
    class {
      state = 'running';
      currentTime = 0;
      createOscillator = createOscillator;
      createGain = () => ({ gain, disconnect: vi.fn() });
      close = async () => {};
    },
  );
  const s = new BubbleSound();
  s.unlock();
  s.play('flor');
  expect(gain.linearRampToValueAtTime).toHaveBeenCalledWith(0.008, 0.06);
  expect(gain.linearRampToValueAtTime).toHaveBeenCalledWith(0, 0.9);
  s.play('concha');
  expect(gain.cancelAndHoldAtTime).toHaveBeenCalled();
  expect(gain.linearRampToValueAtTime).toHaveBeenCalledWith(0, 0.04);
  expect(frequency.setValueAtTime).toHaveBeenCalledWith(330, 0.04);
  expect(createOscillator).toHaveBeenCalledOnce();
  s.toggle();
  s.play('cesta');
  expect(createOscillator.mock.results[0].value.disconnect).toHaveBeenCalledOnce();
  expect(createOscillator).toHaveBeenCalledOnce();
  s.toggle();
  s.play('nevoa');
  gain.cancelAndHoldAtTime.mockImplementationOnce(() => {
    throw Error();
  });
  s.play('cesta');
  expect(gain.cancelScheduledValues).toHaveBeenCalled();
  s.close();
  expect(createOscillator.mock.results[1].value.disconnect).toHaveBeenCalledOnce();
  for (const [level] of gain.linearRampToValueAtTime.mock.calls) expect(level).toBeLessThanOrEqual(0.012);
});
