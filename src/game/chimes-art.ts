import { sticker, eye, smile, type Brush } from './animals';
import { shell } from './basket-art';
import { ease, oval, paint } from './otter';
import { halo, type Voice, type Chimes } from './chimes';
import type { Frame } from './round';
import { drawPointer, drawHand } from './scene';
function snail(c: Brush) {
  sticker(c, 'M-87 10C-89 -73 21 -79 25 -6Q33 54 -28 54Q-84 54 -87 10Z', '#89ede1', '#289eaa');
  paint(
    c,
    'M-34 52C-81 52 -99 -5 -60 -30C-17 -56 21 -1 -17 19Q-42 27 -48 3Q-48 -15 -31 -11',
    '',
    8,
    '#237e88',
  );
  paint(c, 'M-68 -20Q-58 -36 -42 -38', '', 7, '#d9fff3');
  for (const x of [27, 62]) {
    paint(c, x === 27 ? 'M38 -26L23 -63' : 'M61 -30L68 -63', '', 7);
    oval(c, x === 27 ? 23 : 68, -63, 9, 9, '#a0efcc', 4);
  }
  sticker(
    c,
    'M-65 52Q-60 45 -42 48C3 54 12 18 12 -5C12 -59 91 -55 89 -3C90 60 20 87 -55 70Q-71 66 -65 52Z',
    '#d1f7bd',
    '#68cdba',
  );
  c.save();
  c.translate(52, -8);
  c.scale(0.73, 0.73);
  eye(c, -21, 0);
  eye(c, 21, 0);
  smile(c, 0, 14);
  c.restore();
}
function flower(c: Brush) {
  for (let layer = 0; layer < 2; layer++)
    for (let i = 0; i < 5; i++) {
      c.save();
      c.rotate(i * Math.PI * 0.4);
      const shape = 'M-15 4C-87 -108 86 -108 15 4Z';
      if (!layer) paint(c, shape, '#fff9eb', 14, '#fff9eb');
      else {
        sticker(c, shape, '#ffef87', '#ffac34', false);
        paint(c, 'M-21 -50Q-20 -63 -9 -63', '', 6, '#fff9c9');
      }
      c.restore();
    }
  oval(c, 0, 0, 37, 37, '#ffefc3', 4);
  c.scale(0.69, 0.69);
  eye(c, -21, -6);
  eye(c, 21, -6);
  smile(c, 0, 7);
}
function disk(c: Brush, name: Voice, x: number, y: number, d: number, level: number, ring = 1) {
  c.save();
  c.translate(x, y);
  c.scale(d / 240, d / 240);
  c.lineJoin = c.lineCap = 'round';
  if (ring < 1) {
    c.save();
    c.globalAlpha *= Math.sin(Math.PI * ring) * 0.8;
    const r = 119 + 16 * ease(ring);
    oval(c, 0, 0, r, r, 'transparent');
    c.strokeStyle = '#ffe7a3';
    c.lineWidth = 6;
    c.stroke();
    c.restore();
  }
  oval(c, 0, 0, 116, 116, '#ffefcaf0', 5);
  c.strokeStyle = '#fff9eb';
  c.lineWidth = 3;
  c.stroke();
  c.save();
  c.globalAlpha *= level;
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 115);
  g.addColorStop(0, '#fff9eb');
  g.addColorStop(level, '#fff9eb');
  g.addColorStop(1, '#fff9eb00');
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = '#efad38';
  c.lineWidth = 12;
  c.stroke();
  c.restore();
  if (name === 'caracol') snail(c);
  else if (name === 'concha') shell(c, 0, 0, 185);
  else flower(c);
  c.restore();
}
export function drawChimes(game: Chimes, { ctx: c, now, reduced, pointer }: Frame) {
  if (pointer) drawHand(c, pointer);
  c.save();
  c.globalAlpha = ease(now / 800);
  for (const pad of game.pads) {
    const { x, y, w } = pad.box;
    disk(c, pad.name, x, y, w / halo, pad.level(now), reduced ? 1 : (now - pad.since) / 670);
  }
  c.restore();
}
export function chimesCard(c: Brush) {
  disk(c, 'caracol', 94, 99, 151, 0);
  disk(c, 'flor', 225, 99, 148, 0);
  disk(c, 'concha', 161, 154, 140, 1);
}
export function chimesPreview(c: Brush, t: number, still: boolean) {
  const p = still ? 1 : ease((t - 0.32) / 0.3);
  const a = still ? 0 : ease((t - 0.08) / 0.12) * (1 - ease((t - 0.32) / 0.2));
  const b = still ? 1 : ease((t - 0.54) / 0.12) * (1 - ease((t - 0.81) / 0.17));

  disk(c, 'caracol', 106, 140, 118, a);
  disk(c, 'concha', 200, 252, 118, b);
  disk(c, 'flor', 294, 140, 118, 0);
  drawPointer(c, 82 + 90 * p, 180 + 100 * p, 48);
}
