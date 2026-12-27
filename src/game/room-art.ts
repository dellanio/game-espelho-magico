import type { Brush } from './animals';
import { ease, oval, paint } from './otter';
import { drawHand, drawPointer } from './scene';
import { bunny, face, heart, local, sticker } from './toys';
import type { Pet, Rabbits, Room } from './room';
import type { Frame } from './round';
import type { Vec2 } from '../core/types';

function peek(c: Brush, p: Vec2, size: number, k: number, u: number, wiggle: number) {
  local(c, p, size, () => {
    oval(c, 0, 79, 97, 13, '#442d4529');
    c.save();
    c.beginPath();
    c.rect(-100, -105, 200, 154);
    c.clip();
    bunny(c, { x: 0, y: 30 - 56 * u + wiggle }, 158, k, u > 0.86);
    c.restore();
    c.translate(0, 54 + 10 * u);
    c.scale(1, 1 - 0.26 * u);
    const pillow = 'M-81-6Q-108-60-55-43Q0-58 56-43Q108-61 83-6Q112 55 55 34Q0 43-56 34Q-112 56-81-6Z';
    const colors = [
      ['#ffe593', '#ef9e4c'],
      ['#b4f2de', '#37b8af'],
      ['#efcdfd', '#b184d9'],
    ][k];
    sticker(c, pillow, colors[0], colors[1]);
    c.save();
    c.scale(0.86, 0.75);
    c.setLineDash([7, 7]);
    paint(c, pillow, '', 3, '#fff2d9');
    c.restore();
    if (u > 0.8) heart(c, { x: 0, y: -4 }, 44);
    else paint(c, 'M0-24L7-10L23-9L12 2L15 16L0 9L-15 16L-11 2L-23-9L-7-10Z', '#fff3d1', 2.8);
    for (const side of [-1, 1]) oval(c, side * 43, -41, 13, 10, '#fff0d7', 3);
  });
}
function cat(c: Brush, p: Vec2, size: number, phase: string, t: number) {
  const sleep = phase === 'sleeping',
    happy = phase === 'purring',
    eating = phase === 'eating';
  local(c, p, size, () => {
    oval(c, 0, 82, 95, 12, '#38234c38');
    c.save();
    c.translate(37, 58);
    c.rotate(0.08 * Math.sin(t * 1.9));
    const tail = 'M-5 0Q13 4 26-11C34-34 13-45 30-60C51-76 65-17 45 13Q28 40-6 22Z';
    sticker(c, tail, '#ffdc90', '#e78b42');
    paint(c, 'M26-42L50-48M28-25L52-28', '', 7, '#b65c38');
    c.restore();
    sticker(c, 'M-40 71Q-64 52-36 12Q0-27 38 15Q65 51 39 71Z', '#ffd48a', '#e99347');
    oval(c, 0, 52, 27, 26, '#fff1d3');
    for (const s of [-1, 1]) oval(c, s * 29, 72, 22, 13, '#fff4d4', 4);
    paint(c, 'M-37 18Q0 39 37 18L34 34Q-4 52-34 34Z', '#159e98', 4);
    oval(c, 0, 45, 10, 10, '#ffdc63', 3);
    c.save();
    if (happy || sleep) c.rotate(0.085);
    if (eating) c.translate(0, 7 + Math.sin(8 * t) * 5);
    sticker(
      c,
      'M-66-22L-64-81Q-63-100-27-57Q0-64 26-57Q63-97 64-80L66-21C94 54-94 54-66-22Z',
      '#ffdb89',
      '#f29b44',
    );
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      paint(c, 'M39-53L56-73L56-39Z', '#ee8d88', 2.5);
      paint(c, 'M60-29L45-24L63-19M9-55L17-53L10-38Z', '#c26b3e');
      paint(c, 'M47 3L81-4M48 11L78 17', '', 3);
      c.restore();
    }
    paint(c, 'M-6-56L0-34L6-56Z', '#c26b3e');
    oval(c, 0, 10, 26, 17, '#fff2d4');
    face(c, -6, happy || sleep || eating, eating);
    paint(c, 'M-6-1Q0-5 6-1Q0 9-6-1Z', '#925046');
    c.restore();
    if (happy) heart(c, { x: 63, y: -68 }, 58);
    if (sleep) moon(c, { x: 64, y: -73 }, 55);
    if (eating) bowl(c, { x: 0, y: 61 }, 100);
  });
}
function bowl(c: Brush, p: Vec2, size: number) {
  local(c, p, size, () => {
    sticker(c, 'M-77-15Q0-76 77-15L63 45Q0 72-63 45Z', '#9df2dc', '#159c9e');
    oval(c, 0, -16, 70, 20, '#80403c', 4);
    for (let i = -2; i <= 2; i++) oval(c, 22 * i, -29 + (i % 2) * 8, 13, 12, '#d58545', 3);
    heart(c, { x: 0, y: 28 }, 45);
  });
}
function yarn(c: Brush, p: Vec2, size: number, a: number) {
  local(
    c,
    p,
    size,
    () => {
      sticker(c, 'M0-78A78 78 0 1 1 0 78A78 78 0 1 1 0-78Z', '#ffa6c4', '#d55781');
      paint(
        c,
        'M-60-48Q14-19 45 63M-38-67Q34-34 59 47M-9-75Q34-57 71 25M-77 2Q-55 2-22-21M-69 30Q-19 12-1-5M-51 55Q-9 38 18 16M-21 70Q7 59 30 38',
        '',
        6,
        '#ad456d',
      );
    },
    a,
  );
}
function moon(c: Brush, p: Vec2, size: number) {
  local(c, p, size, () => {
    sticker(c, 'M-9-80C-116-52-76 119 45 62Q72 47 78 9C15 42-36-16-9-80Z', '#ffed9c', '#f6a937');
    paint(c, 'M44-76L51-55L75-51L55-37L60-15L41-28L20-16L27-39L11-53L34-54Z', '#f6b342', 4);
  });
}
function positioning(c: Brush, g: Room) {
  if (g.marking < 0) return false;
  for (const p of [...g.pending, g.cursor]) {
    local(c, p, p.w, () => {
      if (p !== g.cursor) {
        oval(c, 0, 0, 89, 89, '#ddffeecc', 6);
        paint(c, 'M-39-1L-9 26L43-30', '', 12, '#00665f');
        return;
      }
      c.setLineDash([12, 11]);
      oval(c, 0, 0, 89, 89, '#fffcde8a', 6);
      c.setLineDash([]);
      paint(c, 'M-25 0H25M0-25V25', '', 15, 'white');
      paint(c, 'M-25 0H25M0-25V25', '', 8, '#543772');
    });
  }
  return true;
}
export function drawRabbits(g: Rabbits, { ctx: c, pointer, now, reduced }: Frame) {
  if (positioning(c, g)) return;
  if (pointer) drawHand(c, pointer);
  g.spots.forEach((b, k) => {
    const found = g.found.has(k);
    const up = found ? (g.index === k && !reduced ? ease((now - g.since) / 630) : 1) : 0;
    const wiggle = found || reduced ? 0 : Math.sin(now / 650 + k * 2) * 4;
    peek(c, b, b.w, k, up, wiggle);
  });
}
export function drawPet(g: Pet, { ctx: c, now, reduced, pointer }: Frame) {
  if (positioning(c, g)) return;
  if (pointer) drawHand(c, pointer);
  const b = g.spots[0],
    t = reduced ? 0 : now / 1000;
  const playing = g.phase === 'playing';
  const u = reduced ? 0 : Math.sin((now - g.since) / 330);
  const shift = playing ? u * b.w * 0.07 : 0;
  cat(c, { x: b.x + shift, y: b.y }, b.w, g.phase, t);
  if (playing) yarn(c, { x: b.x + b.w * 0.27 + shift, y: b.y + b.w * 0.28 }, b.w * 0.31, u * 1.6);
  g.tools.forEach((p, i) => {
    oval(c, p.x, p.y, p.w * 0.45, p.w * 0.45, '#fff8e6', 2.5);
    if (!i) bowl(c, p, p.w * 0.9);
    if (i === 1) yarn(c, p, p.w * 0.86, 0);
    if (i === 2) moon(c, p, p.w * 0.84);
  });
}
export const roomGallery = {
  coelhos: {
    card(c: Brush) {
      peek(c, { x: 158, y: 114 }, 221, 1, 1, 0);
    },
    preview(c: Brush, t: number, still: boolean) {
      const u = still ? 0.72 : ease((t - 0.25) / 0.35);
      peek(c, { x: 182, y: 206 }, 241, 1, u, 0);
      drawPointer(c, 240, 240 - u * 50, 66);
    },
  },
  bichinho: {
    card(c: Brush) {
      cat(c, { x: 160, y: 115 }, 230, 'purring', 0);
    },
    preview(c: Brush, t: number, still: boolean) {
      const u = still ? 0.58 : ease((t - 0.09) / 0.48);
      cat(c, { x: 190, y: 227 }, 235, u > 0.5 ? 'purring' : 'ready', still ? 0 : t * 5.6);
      drawPointer(c, 285 - 82 * u, 81 + 36 * u, 52);
    },
  },
};
