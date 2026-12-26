import { afterEach, expect, it, vi } from 'vitest';
import { BubbleSound } from '../../src/game/sound';

afterEach(() => vi.unstubAllGlobals());

it('inicia baixo, corta a voz anterior e respeita o silêncio e o volume escolhido', () => {
  const voice = () => ({
    frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
    start: vi.fn(),
    stop: vi.fn(),
    disconnect: vi.fn(),
    connect: vi.fn().mockReturnThis(),
  });
  const createOscillator = vi.fn(voice);
  const ramps = vi.fn();
  const close = vi.fn(async () => {});
  vi.stubGlobal(
    'AudioContext',
    class {
      currentTime = 0;
      state = 'running';
      createOscillator = createOscillator;
      createGain = () => ({
        gain: {
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: ramps,
          exponentialRampToValueAtTime: vi.fn(),
        },
      });
      close = close;
    },
  );
  const audio = new BubbleSound();
  audio.unlock();
  expect(audio.level).toBe(10);
  audio.pop();
  expect(ramps).toHaveBeenCalledWith(0.012, 0.025);
  expect(ramps).toHaveBeenCalledWith(0, 0.2);
  audio.pop();
  expect(createOscillator.mock.results[0].value.disconnect).toHaveBeenCalledOnce();
  audio.setLevel(8);
  expect(createOscillator.mock.results[1].value.disconnect).toHaveBeenCalledOnce();
  audio.toggle();
  audio.pop();
  expect(createOscillator).toHaveBeenCalledTimes(2);
  audio.toggle();
  expect(audio.level).toBe(8);
  audio.close();
  expect(close).toHaveBeenCalledOnce();
});

it('continua em silêncio quando o equipamento não oferece áudio', () => {
  vi.stubGlobal('AudioContext', undefined);
  const audio = new BubbleSound();
  audio.onUnavailable = vi.fn();
  audio.unlock();
  audio.pop();
  expect(audio.onUnavailable).toHaveBeenCalledOnce();
});
