import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import type { Delegate, FromWorker, RawHand, ToWorker } from './protocol';

import { restrictedFetch } from './privacy';

const load = self.fetch.bind(self);
const post = (message: FromWorker) => self.postMessage(message);
let landmarker: HandLandmarker | undefined;

async function init(baseUrl: string, delegate: Delegate): Promise<void> {
  self.fetch = restrictedFetch(self.location.origin, baseUrl, load, () => !!landmarker);
  // O segundo argumento escolhe o carregador próprio para workers do tipo módulo.
  const fileset = await FilesetResolver.forVisionTasks(baseUrl, true);
  landmarker = await HandLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: `${baseUrl}/hand_landmarker.task`, delegate },
    canvas: new OffscreenCanvas(1, 1),
    runningMode: 'VIDEO',
    numHands: 2,
    minHandDetectionConfidence: 0.6,
    minHandPresenceConfidence: 0.6,
    minTrackingConfidence: 0.5,
  });
  post({ type: 'ready' });
}

function detect(bitmap: ImageBitmap, time: number): void {
  try {
    const result = landmarker!.detectForVideo(bitmap, time);
    const hands: RawHand[] = result.landmarks.map((points, index) => ({
      side: result.handedness[index]?.[0]?.categoryName === 'Left' ? 'left' : 'right',
      landmarks: points.map(({ x, y, z }) => ({ x, y, z })),
    }));
    post({ type: 'result', time, hands });
  } finally {
    bitmap.close();
  }
}

self.onmessage = async ({ data }: MessageEvent<ToWorker>) => {
  try {
    if (data.type === 'init') await init(data.baseUrl, data.delegate);
    else detect(data.bitmap, data.time);
  } catch (error) {
    post({ type: 'error', message: error instanceof Error ? error.message : String(error) });
  }
};
