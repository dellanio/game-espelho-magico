export type Side = 'left' | 'right';
export type Delegate = 'GPU' | 'CPU';

/** Mão como sai do MediaPipe: coordenadas de 0 a 1 do quadro da câmera, sem espelhar. */
export interface RawHand {
  side: Side;
  landmarks: { x: number; y: number; z: number }[];
}

export type ToWorker =
  | { type: 'init'; baseUrl: string; delegate: Delegate; detectExtra?: boolean }
  | { type: 'frame'; bitmap: ImageBitmap; time: number };

export type FromWorker =
  | { type: 'ready' }
  | { type: 'result'; time: number; hands: RawHand[]; crowded?: boolean }
  | { type: 'error'; message: string };
