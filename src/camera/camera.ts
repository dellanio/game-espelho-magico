import { CONFIG } from '../core/config';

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
        help: 'Verifique se a câmera está ligada ou se uma tecla do notebook a desativou. Depois, tente de novo.',
      };
    case 'Disconnected':
      return { title: 'Câmera desconectada', help: 'Conecte a câmera e tente de novo.' };
    case 'NotReadableError':
    case 'AbortError':
      return {
        title: 'A câmera está em uso',
        help: 'Feche o outro programa que usa a câmera, como uma chamada de vídeo. Depois, tente de novo.',
      };
    default:
      return {
        title: 'A câmera não abriu',
        help: 'Recarregue a página. Se continuar, use o Chrome ou o Edge atualizados em localhost.',
      };
  }
}

/** Uma instância por abertura. Nunca reaproveitar uma permissão que chegou depois do fim. */
export class Camera {
  onProblem: (problem: CameraProblem | null) => void = () => {};
  private stream?: MediaStream;
  private stopped = false;

  constructor(
    private readonly video: HTMLVideoElement,
    private readonly preferred?: string,
  ) {}

  async start(): Promise<void> {
    if (this.stopped) return;
    try {
      const { width, height, frameRate } = CONFIG.camera;
      const devices = navigator.mediaDevices;
      if (!devices) throw new Error('Câmera indisponível');
      const preferred = this.preferred;
      const stream = await devices.getUserMedia({
        audio: false,
        video: {
          width: { ideal: width },
          height: { ideal: height },
          frameRate: { ideal: frameRate },
          ...(preferred ? { deviceId: { ideal: preferred } } : {}),
        },
      });
      if (this.stopped) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      this.stream = stream;
      const track = stream.getVideoTracks()[0];
      if (!track || track.readyState === 'ended') return this.disconnected();
      track.addEventListener('ended', this.disconnected);
      this.video.srcObject = stream;
      await this.video.play();
      if (!this.stopped) this.onProblem(null);
    } catch (error) {
      if (this.stopped) return;
      this.stop();
      this.onProblem(cameraErrorMessage(error));
    }
  }

  private disconnected = (): void => {
    this.stop();
    this.onProblem(cameraErrorMessage({ name: 'Disconnected' }));
  };

  stop(): void {
    this.stopped = true;
    if (!this.stream) return;
    this.stream.getVideoTracks().forEach((track) => track.removeEventListener('ended', this.disconnected));
    this.stream.getTracks().forEach((track) => track.stop());
    this.stream = undefined;
    this.video.pause();
    this.video.srcObject = null;
  }
}
