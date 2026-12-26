import { CONFIG } from '../core/config';

const STORAGE_KEY = 'airbattery.camera';
const INTEGRATED = /integrated|integrada|built-?in|internal|interna|embutida/i;

type Device = Pick<MediaDeviceInfo, 'deviceId' | 'label' | 'kind'>;

export interface CameraProblem {
  title: string;
  help: string;
}

/** Câmera lembrada, senão a integrada, senão nenhuma preferência. */
export function chooseCamera(devices: Device[], savedId?: string | null): string | undefined {
  const cameras = devices.filter((device) => device.kind === 'videoinput');
  if (savedId && cameras.some((camera) => camera.deviceId === savedId)) return savedId;
  return cameras.find((camera) => INTEGRATED.test(camera.label))?.deviceId;
}

export function cameraErrorMessage(error: unknown): CameraProblem {
  const name = (error as { name?: string } | undefined)?.name;
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return {
        title: 'A câmera está bloqueada',
        help: 'Clique no ícone à esquerda do endereço, permita a câmera e volte aqui. O vídeo não sai deste computador.',
      };
    case 'NotFoundError':
    case 'OverconstrainedError':
      return {
        title: 'Nenhuma câmera encontrada',
        help: 'Verifique se a câmera está ligada ou se uma tecla do notebook a desativou. O app tenta de novo sozinho.',
      };
    case 'NotReadableError':
    case 'AbortError':
      return {
        title: 'A câmera está em uso',
        help: 'Feche o outro programa que usa a câmera, como uma chamada de vídeo. O app tenta de novo sozinho.',
      };
    default:
      return {
        title: 'A câmera não abriu',
        help: 'Recarregue a página. Se continuar, use o Chrome ou o Edge atualizados em localhost.',
      };
  }
}

export class Camera {
  onProblem: (problem: CameraProblem | null) => void = () => {};
  private stream: MediaStream | undefined;
  private retryTimer = 0;
  private opening = false;
  private reopen = false;

  constructor(private readonly video: HTMLVideoElement) {}

  async start(): Promise<void> {
    navigator.mediaDevices?.addEventListener('devicechange', () => {
      if (!this.isLive()) void this.open();
    });
    void navigator.permissions
      ?.query({ name: 'camera' as PermissionName })
      .then((status) => status.addEventListener('change', () => !this.isLive() && void this.open()))
      .catch(() => {});
    await this.open();
  }

  /** Passa para a próxima câmera e a deixa lembrada. */
  async next(): Promise<string | undefined> {
    const cameras = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput');
    if (cameras.length < 2) return undefined;
    // A última escolhida, mesmo que ainda esteja abrindo ou ocupada, para a tecla nunca ficar presa numa câmera.
    const current = localStorage.getItem(STORAGE_KEY) ?? this.stream?.getVideoTracks()[0]?.getSettings().deviceId;
    const camera = cameras[(cameras.findIndex((d) => d.deviceId === current) + 1) % cameras.length]!;
    localStorage.setItem(STORAGE_KEY, camera.deviceId);
    this.reopen = this.opening;
    await this.open();
    return camera.label;
  }

  /** O que a câmera entregou de fato, que pode ser menos do que foi pedido. */
  info(): { width: number; height: number; frameRate: number } | null {
    const settings = this.stream?.getVideoTracks()[0]?.getSettings();
    if (!settings?.width || !settings.height) return null;
    return { width: settings.width, height: settings.height, frameRate: settings.frameRate ?? 0 };
  }

  private isLive(): boolean {
    return this.stream?.getVideoTracks().some((track) => track.readyState === 'live') ?? false;
  }

  private async open(): Promise<void> {
    // Avisos de permissão e de dispositivo chegam durante a abertura; só a tecla C pede para abrir outra vez.
    if (this.opening) return;
    this.opening = true;
    clearTimeout(this.retryTimer);
    try {
      if (!navigator.mediaDevices) throw new Error('sem suporte');
      this.stop();
      let stream = await this.request(localStorage.getItem(STORAGE_KEY) ?? undefined);
      // Os nomes das câmeras só aparecem depois da permissão, então a escolha certa vem na segunda chamada.
      const devices = await navigator.mediaDevices.enumerateDevices();
      const wanted = chooseCamera(devices, localStorage.getItem(STORAGE_KEY));
      if (wanted && stream.getVideoTracks()[0]?.getSettings().deviceId !== wanted) {
        stream.getTracks().forEach((track) => track.stop());
        stream = await this.request(wanted);
      }
      this.stream = stream;
      stream.getVideoTracks()[0]?.addEventListener('ended', () => void this.open());
      this.video.srcObject = stream;
      await this.video.play();
      this.onProblem(null);
    } catch (error) {
      this.onProblem(cameraErrorMessage(error));
      // Insistir com a permissão negada abriria pedidos repetidos; nesse caso o aviso de permissão nos acorda.
      if ((error as { name?: string })?.name !== 'NotAllowedError') {
        this.retryTimer = window.setTimeout(() => void this.open(), 3000);
      }
    } finally {
      this.opening = false;
    }
    if (this.reopen) {
      this.reopen = false;
      await this.open();
    }
  }

  private request(deviceId?: string): Promise<MediaStream> {
    const { width, height, frameRate } = CONFIG.camera;
    return navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        width: { ideal: width },
        height: { ideal: height },
        frameRate: { ideal: frameRate },
        ...(deviceId ? { deviceId: { ideal: deviceId } } : {}),
      },
    });
  }

  private stop(): void {
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = undefined;
  }
}
