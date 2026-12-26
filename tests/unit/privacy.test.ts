import { expect, test, vi } from 'vitest';
import { restrictedFetch } from '../../src/tracking/privacy';

test('só o motor e os dados locais podem passar durante a abertura', async () => {
  const origin = 'https://jogo.example';
  const get = vi.fn(async () => new Response('teste'));
  let ready = false;
  const request = restrictedFetch(origin, origin + '/mediapipe', get, () => ready);
  await request(origin + '/mediapipe/hand_landmarker.task');
  await request(origin + '/mediapipe/vision_wasm_module_internal.wasm');
  await expect(request('https://externo.example/v1/log', { method: 'POST' })).rejects.toThrow();
  await expect(request(origin + '/mediapipe/hand_landmarker.task', { method: 'POST' })).rejects.toThrow();
  await expect(request(origin + '/outro')).rejects.toThrow();
  ready = true;
  await expect(request(origin + '/mediapipe/hand_landmarker.task')).rejects.toThrow();
  expect(get).toHaveBeenCalledTimes(2);
});
