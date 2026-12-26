import { animals, cols, rows, revealMs, type Fog } from './fog';
import { animal, type Brush } from './animals';
import { ease, shading } from './otter';
import { drawHand, drawPointer } from './scene';
import type { Frame } from './round';
function cloud(c: Brush) {
  c.beginPath();
  for (let i = 0; i <= 180; i++) {
    const a = (i * Math.PI) / 90,
      r = 0.946 + 0.024 * Math.sin(13 * a) + 0.013 * Math.sin(9 * a);
    c.lineTo(320 * Math.cos(a) * r, 210 * Math.sin(a) * r);
  }
  c.closePath();
  c.fillStyle = shading(c, -200, 200, '#fffffff2', '#d4edf5f5');
  c.fill();
  c.strokeStyle = '#558ca4';
  c.lineWidth = 5;
  c.stroke();
  c.strokeStyle = '#fff9eb';
  c.lineWidth = 2;
  c.stroke();
}
function layer(w: number, h: number) {
  const tile = document.createElement('canvas');
  tile.width = w;
  tile.height = h;
  return tile.getContext('2d')!;
}
let mask: Brush | undefined,
  cover: Brush | undefined,
  last: Fog['cells'] | undefined,
  count = -1;
function mist(g: Fog) {
  mask ??= layer(cols, rows);
  cover ??= layer(640, 420);
  if (last !== g.cells || count !== g.cleared) {
    last = g.cells;
    count = g.cleared;
    const c = cover;
    c.clearRect(0, 0, 640, 420);
    c.save();
    c.translate(320, 210);
    animal(c, g.cue, 0, 0, 380);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = '#5b98ae';
    c.fillRect(-320, -210, 640, 420);
    c.globalCompositeOperation = 'destination-over';
    cloud(c);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 0.72;
    cloud(c);
    c.globalAlpha = 1;
    mask.clearRect(0, 0, cols, rows);
    for (const [i, cell] of g.cells.entries())
      if (cell.clean) mask.fillRect(i % cols, Math.floor(i / cols), 1, 1);
    c.globalCompositeOperation = 'destination-out';
    c.filter = 'blur(7px)';
    c.drawImage(mask.canvas, -320, -210, 640, 420);
    c.restore();
  }
  return cover.canvas;
}
export function drawFog(g: Fog, { ctx: c, now, pointer }: Frame) {
  if (pointer && g.phase !== 'farewell') drawHand(c, pointer);
  const age = now - g.since;
  c.save();
  if (g.phase === 'farewell') {
    const { x, y, w, h } = g.group;
    c.globalAlpha = ease(age / 600);
    animals.forEach((key, i) => animal(c, key, x + (w * (i - 1.5)) / 4, y, h));
  } else {
    if (g.trail) {
      const { x, y, w, h } = g.trail;
      for (const [i, key] of animals.entries()) {
        const a = x + (w * (i - 1.5)) / 4;
        if (i < g.index || (i === g.index && ['found', 'leaving'].includes(g.phase))) animal(c, key, a, y, h);
        else {
          const ctx = outline(key);
          c.drawImage(ctx, a - h / 2, y - h / 2, h, h);
        }
      }
    }
    const { x, y, w, h } = g.cloud;
    c.globalAlpha =
      g.phase === 'arriving' ? ease(age / 800) : g.phase === 'leaving' ? 1 - ease(age / 600) : 1;
    animal(c, g.cue, x, y, (w * 38) / 64);
    if (g.phase !== 'leaving') {
      if (g.phase === 'found') c.globalAlpha *= 1 - ease(age / revealMs);
      if (c.globalAlpha) c.drawImage(mist(g), x - w / 2, y - h / 2, w, h);
    }
  }
  c.restore();
}
const outlines = new Map<string, HTMLCanvasElement>();
function outline(key: Fog['cue']) {
  const cached = outlines.get(key);
  if (cached) return cached;
  const c = layer(100, 100);
  animal(c, key, 50, 50, 98);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = '#38667b';
  c.fillRect(0, 0, 100, 100);
  c.globalCompositeOperation = 'destination-out';
  animal(c, key, 50, 50, 79);
  outlines.set(key, c.canvas);
  return c.canvas;
}
export function fogPreview(c: Brush, t: number, still: boolean) {
  const p = still ? 0.5 : ease((t - 0.1) / 0.56);
  c.save();
  c.translate(200, 186);
  c.scale(0.53, 0.53);
  animal(c, 'peixe', 0, 0, 380);
  c.save();
  c.beginPath();
  c.rect(-320 + 640 * p, -220, 650, 440);
  c.clip();
  cloud(c);
  c.restore();
  c.globalAlpha *= still ? 1 : 1 - ease((t - 0.57) / 0.11);
  drawPointer(c, -280 + p * 510, -71, 122);
  c.restore();
}
export function fogCard(c: Brush) {
  c.save();
  c.translate(160, 113);
  c.scale(0.46, 0.46);
  cloud(c);
  animal(c, 'peixe', 35, -3, 374);
  c.restore();
}
