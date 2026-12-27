import { natureGallery } from './nature-art';
import { roomGallery } from './room-art';
import { shapesCard, shapesPreview } from './shapes-art';
import { boatCard, boatPreview } from './boat-art';
import { chimesCard, chimesPreview } from './chimes-art';
import { basketCard, basketPreview } from './basket-art';
import type { Brush } from './animals';
import { fogCard, fogPreview } from './fog-art';

export const gallery: Record<
  string,
  { card: (c: Brush) => void; preview: (c: Brush, t: number, still: boolean) => void }
> = {
  ...natureGallery,
  ...roomGallery,
  encaixe: { card: shapesCard, preview: shapesPreview },
  nevoa: { card: fogCard, preview: fogPreview },
  cesta: { card: basketCard, preview: basketPreview },
  sons: { card: chimesCard, preview: chimesPreview },
  vez: { card: boatCard, preview: boatPreview },
};
