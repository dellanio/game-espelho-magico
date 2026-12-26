import type { Size, Vec2 } from '../core/types';

/** Escala do vídeo quando ele preenche a tela cortando as sobras (object-fit: cover). */
export const coverScale = (video: Size, view: Size): number =>
  Math.max(view.width / video.width, view.height / video.height);

/** Único lugar do app em que o espelhamento acontece. */
export function toScreen(point: Vec2, video: Size, view: Size): Vec2 {
  const scale = coverScale(video, view);
  return {
    x: view.width / 2 + (0.5 - point.x) * video.width * scale,
    y: view.height / 2 + (point.y - 0.5) * video.height * scale,
  };
}
