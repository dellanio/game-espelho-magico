import { afterEach, describe, expect, it, vi } from 'vitest';
import { Camera } from '../../src/camera/camera';
import { HandTracker } from '../../src/tracking/tracker';
import type { FromWorker } from '../../src/tracking/protocol';

afterEach(() => vi.unstubAllGlobals());

function capture() {
  const track = Object.assign(new EventTarget(), {
    stop: vi.fn(),
    getSettings: () => ({ deviceId: 'integrada' }),
    readyState: 'live',
  });
  const stream = { getVideoTracks: () => [track], getTracks: () => [track] };
  const devices = Object.assign(new EventTarget(), {
    getUserMedia: vi.fn().mockResolvedValue(stream),
    enumerateDevices: async () => [],
  });
  vi.stubGlobal('navigator', { mediaDevices: devices });
  const video = { srcObject: null, play: vi.fn(), pause: vi.fn() };
  const camera = new Camera(video as unknown as HTMLVideoElement);
  camera.onProblem = vi.fn();
  return { camera, track, video, devices, stream };
}

describe('câmera por sessão', () => {
  it('pede apenas vídeo e ao sair remove o vídeo e os ouvintes', async () => {
    const { camera, video, devices, track, stream } = capture();
    await camera.start();
    expect(devices.getUserMedia).toHaveBeenCalledWith(expect.objectContaining({ audio: false }));
    expect(video.srcObject).toBe(stream);
    camera.stop();
    expect(video.srcObject).toBeNull();
    expect(track.stop).toHaveBeenCalledOnce();
    devices.dispatchEvent(new Event('devicechange'));
    track.dispatchEvent(new Event('ended'));
    expect(devices.getUserMedia).toHaveBeenCalledOnce();
  });
  it('descarta resposta de permissão após o cancelamento', async () => {
    const { camera, track, video } = capture();
    const pending = camera.start();
    camera.stop();
    await pending;
    expect(track.stop).toHaveBeenCalledOnce();
    expect(video.play).not.toHaveBeenCalled();
    expect(camera.onProblem).not.toHaveBeenCalled();
  });
  it('encerra ao perder o dispositivo e não tenta reabrir', async () => {
    const { camera, devices, track, video } = capture();
    await camera.start();
    track.dispatchEvent(new Event('ended'));
    expect(video.srcObject).toBeNull();
    expect(camera.onProblem).toHaveBeenLastCalledWith(expect.objectContaining({ title: 'Câmera desconectada' }));
    expect(devices.getUserMedia).toHaveBeenCalledOnce();
  });
});

function setupTracker() {
  const workers: MockWorker[] = [];
  class MockWorker {
    constructor() {
      workers.push(this);
    }
    onmessage = (_: { data: FromWorker }) => {};
    postMessage = vi.fn();
    terminate = vi.fn();
  }
  vi.stubGlobal('Worker', MockWorker);
  vi.stubGlobal('document', { baseURI: 'http://localhost:5175/' });
  const video = { requestVideoFrameCallback: vi.fn(() => 4), cancelVideoFrameCallback: vi.fn() };
  const tracker = new HandTracker(video as unknown as HTMLVideoElement);
  tracker.onError = vi.fn();
  return { workers, video, tracker };
}

describe('processamento da câmera', () => {
  it('encerra worker e descarta mensagens atrasadas', () => {
    const { workers, video, tracker } = setupTracker();
    tracker.onResult = vi.fn();
    tracker.stop();
    workers[0].onmessage?.({ data: { type: 'result', hands: [], time: 0 } });
    expect(tracker.onResult).not.toHaveBeenCalled();
    expect(workers[0].terminate).toHaveBeenCalledOnce();
    expect(video.cancelVideoFrameCallback).toHaveBeenCalledWith(4);
  });
  it('só tenta CPU automaticamente durante a preparação', () => {
    const { workers, tracker } = setupTracker();
    workers[0].onmessage({ data: { type: 'error', message: 'GPU' } });
    expect(workers).toHaveLength(2);
    expect(tracker.delegate).toBe('CPU');
    workers[1].onmessage({ data: { type: 'error', message: 'CPU' } });
    expect(tracker.onError).toHaveBeenCalledOnce();
  });
  it('em jogo, falha da GPU não inicia outro download', () => {
    const { workers, tracker } = setupTracker();
    workers[0].onmessage({ data: { type: 'ready' } });
    workers[0].onmessage({ data: { type: 'error', message: 'GPU' } });
    expect(workers).toHaveLength(1);
    expect(tracker.onError).toHaveBeenCalledOnce();
  });
});
