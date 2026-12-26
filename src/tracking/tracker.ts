import { CONFIG } from '../core/config';
import type { Delegate, FromWorker, RawHand, ToWorker } from './protocol';

export interface TrackerResult {
  time: number;
  hands: RawHand[];
  crowded?: boolean;
}

/** Envia ao worker sempre o quadro mais recente da câmera, sem fila: quadro velho é atraso na tela. */
export class HandTracker {
  onResult: (result: TrackerResult) => void = () => {};
  onReady: () => void = () => {};
  /** Não reiniciar um modelo durante a partida. */
  onError: (message: string) => void = () => {};
  /** Tempo entre a chegada do quadro à página e o resultado, em ms. */
  latency = 0;
  /** Tempo entre a câmera capturar o quadro e o resultado, em ms. Zero se o navegador não informa a captura. */
  sinceCapture = 0;
  delegate: Delegate = 'GPU';

  private worker: Worker;
  private stopped = false;
  private frameId: number;
  private ready = false;
  private busy = false;
  private freshSince: number | undefined;
  private lastTime = 0;
  private captured: number | undefined;
  private sentCaptured: number | undefined;

  constructor(
    private readonly video: HTMLVideoElement,
    delegate: Delegate = 'GPU',
    private readonly detectExtra = false,
  ) {
    this.delegate = delegate;
    if (!video.requestVideoFrameCallback) throw new Error('Vídeo incompatível');
    this.worker = this.startWorker();
    const onFrame = (_now: number, metadata: VideoFrameCallbackMetadata) => {
      if (this.stopped) return;
      this.freshSince = performance.now();
      this.captured = metadata.captureTime;
      void this.pump();
      this.frameId = video.requestVideoFrameCallback(onFrame);
    };
    this.frameId = video.requestVideoFrameCallback(onFrame);
  }

  stop(): void {
    if (this.stopped) return;
    this.stopped = true;
    this.ready = false;
    this.video.cancelVideoFrameCallback(this.frameId);
    this.worker.terminate();
  }

  private startWorker(): Worker {
    const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
      if (this.worker === worker && !this.stopped) this.receive(data);
    };
    worker.onerror = (event) => {
      if (this.worker === worker && !this.stopped) this.fail(event.message || 'O worker parou.');
    };
    const baseUrl = new URL('mediapipe', document.baseURI).href;
    worker.postMessage({
      type: 'init',
      baseUrl,
      delegate: this.delegate,
      detectExtra: this.detectExtra,
    } satisfies ToWorker);
    return worker;
  }

  private async pump(): Promise<void> {
    if (!this.ready || this.busy || this.freshSince === undefined || this.video.videoWidth === 0) return;
    this.busy = true;
    // O MediaPipe exige tempos sempre crescentes.
    const time = Math.max(this.freshSince, this.lastTime + 1);
    this.lastTime = time;
    this.freshSince = undefined;
    this.sentCaptured = this.captured;
    const { worker } = this;
    try {
      const width = Math.min(CONFIG.tracking.inputWidth, this.video.videoWidth);
      const bitmap = await createImageBitmap(this.video, { resizeWidth: width, resizeQuality: 'low' });
      if (this.stopped || worker !== this.worker) {
        bitmap.close();
        return;
      }
      worker.postMessage({ type: 'frame', bitmap, time } satisfies ToWorker, [bitmap]);
    } catch {
      // A câmera pode ter sido trocada entre o aviso e a cópia; o próximo quadro resolve.
      this.busy = false;
    }
  }

  private receive(message: FromWorker): void {
    if (message.type === 'error') {
      this.fail(message.message);
      return;
    }
    if (message.type === 'ready') {
      this.ready = true;
      this.onReady();
    } else {
      this.busy = false;
      this.latency = performance.now() - message.time;
      this.sinceCapture = this.sentCaptured === undefined ? 0 : performance.now() - this.sentCaptured;
      this.onResult(message);
    }
    void this.pump();
  }

  /** O MediaPipe só inicia uma vez por worker, então trocar para o processador exige um worker novo. */
  private fail(message: string): void {
    if (this.ready || this.delegate === 'CPU') {
      this.stop();
      this.onError(message);
      return;
    }
    this.worker.terminate();
    this.busy = false;
    this.delegate = 'CPU';
    this.worker = this.startWorker();
  }
}
