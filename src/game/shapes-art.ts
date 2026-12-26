import type { Brush } from './animals';
import { ease, oval, paint, shading } from './otter';
import type { Frame } from './round';
import { drawHand, drawPointer } from './scene';
import { shapes, type Shape, type Shapes } from './shapes';
import { between, type Box } from './space';

const styles = {
  quadrado: {
    path: 'M-55 -81H55Q81 -81 81 -55V55Q81 81 55 81H-55Q-81 81 -81 55V-55Q-81 -81 -55 -81Z',
    shine: 'M-62 -34V-47Q-62 -62 -47 -62H-13',
    top: '#85f6e1', base: '#1fb8b1', edge: '#16576a', shade: '#23828d',
  },
  triangulo: {
    path: 'M-15 -74Q0 -100 15 -74L84 48Q100 76 68 76H-68Q-100 76 -84 48Z',
    shine: 'M-43 12L-8 -49',
    top: '#fff290', base: '#ffb437', edge: '#814029', shade: '#d57b2e',
  },
  circulo: {
    path: 'M0 -85A85 85 0 1 1 0 85A85 85 0 1 1 0 -85Z',
    shine: 'M-61 -24Q-49 -55 -19 -62',
    top: '#ffc4b6', base: '#f47782', edge: '#7f344a', shade: '#c24a63',
  },
};

function shape(c: Brush, key: Shape, b: Box, state: 'slot' | 'piece' | 'matched', lit = false) {
  const { path, shine, top, base, edge, shade } = styles[key];
  c.save();
  c.translate(b.x, b.y);
  c.scale(b.w / 200, b.w / 200);
  c.lineCap = c.lineJoin = 'round';
  const rim = lit ? '#ffdc68' : '#fffaf0';
  if (state === 'slot') {
    paint(c, path, '#fffcf1', 21, '#244b60');
    paint(c, path, '#fffcf1', 14, rim);
    paint(c, path, shading(c, -78, 72, '#acd6de', '#e6f5ed'), 5, '#326076');
    c.save();
    c.clip(new Path2D(path));
    c.translate(0, 9);
    paint(c, path, '', 13, '#4a788766');
    c.restore();
    c.scale(0.82, 0.82);
    c.setLineDash([11, 13]);
    paint(c, path, '', 4, '#446d7a');
  } else {
    const happy = state === 'matched';
    c.translate(0, 4);
    paint(c, path, shade, 19, rim);
    paint(c, path, shade, 5, edge);
    c.translate(0, -10);
    paint(c, path, shading(c, -80, 74, top, base), 5, edge);
    paint(c, shine, '', 8, '#ffffff9c');
    c.translate(0, key === 'triangulo' ? 30 : 4);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      oval(c, 42, 12, 11, 6, '#ef7a738f');
      if (happy) paint(c, 'M18 0Q26 -14 34 0', '', 5);
      else {
        oval(c, 26, -4, 7, 10, '#442c39');
        oval(c, 24, -8, 2.6, 3, '#fff');
      }
      c.restore();
    }
    if (happy) paint(c, 'M-13 9Q0 13 13 9Q0 36 -13 9Z', '#ec7670', 4);
    else paint(c, 'M-9 9Q0 20 9 9', '', 4);
  }
  c.restore();
}

export function drawShapes(g: Shapes, { ctx: c, pointer, now, reduced }: Frame) {
  if (pointer && g.phase !== 'farewell') drawHand(c, pointer);
  const snap = g.phase === 'placed' && !reduced ? Math.sin(Math.PI * ease((now - g.since) / 420)) : 0;
  for (const key of shapes) {
    const slot = g.slots[key];
    const selected = key === g.cue;
    shape(c, key, slot, 'slot', selected);
    if (g.placed.has(key)) {
      shape(c, key, { ...slot, w: slot.w * (0.91 + (selected ? 0.055 * snap : 0)) }, 'matched');
    } else if (!selected || !g.object) shape(c, key, g.pieces[key], 'piece', selected);
  }
  if (g.object && g.cue) shape(c, g.cue, g.object, 'piece', true);
}

const box = (x: number, y: number, w: number) => ({ x, y, w, h: w });

export function shapesCard(c: Brush) {
  shape(c, 'triangulo', box(160, 68, 150), 'piece');
  shape(c, 'quadrado', box(90, 155, 144), 'piece');
  shape(c, 'circulo', box(227, 155, 144), 'piece');
}

export function shapesPreview(c: Brush, t: number, still: boolean) {
  const progress = still ? 0.36 : ease((t - 0.2) / 0.5);
  const slot = box(248, 125, 138);
  const toy = between(box(128, 270, 130), slot, progress);
  shape(c, 'quadrado', slot, 'slot', true);
  c.save();
  c.globalAlpha *= 1 - ease((t - 0.68) / 0.12);
  drawPointer(c, toy.x - 15, toy.y - (still ? 16 : 37 * ease(t / 0.2)), 80);
  c.restore();
  shape(c, 'quadrado', toy, progress === 1 ? 'matched' : 'piece');
}
