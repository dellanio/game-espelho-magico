import { ease, otter, oval, paint, pawPose } from './otter';
import { drawHand, drawPointer } from './scene';
import type { Frame } from './round';
import type { Turns } from './turns';
import { sticker, type Brush } from './animals';
import { between, type Box } from './space';

// Centros no desenho de 240 unidades e extensão de cada peça quando solta.
const parts = [
  {
    x: 0,
    y: 69,
    d: 230,
    path: 'M-107 -20Q-109 -38 -93 -34Q-7 -18 96 -36Q114 -40 107 -19Q91 27 62 32Q0 40 -66 31Q-91 27 -107 -20Z',
    colors: ['#ffdc85', '#c2783c'],
  },
  {
    x: 0,
    y: -26,
    d: 168,
    path: 'M-7 73L-7 -63Q-20 -80 0 -80Q17 -80 7 -63L7 73Z',
    colors: ['#ffc584', '#b96542'],
  },
  {
    x: -49,
    y: -29,
    d: 116,
    path: 'M-39 46Q-55 46 -44 23Q-18 -34 39 -49Q51 -51 47 -36Q39 -9 46 37Q47 48 33 45Q0 39 -39 46Z',
    colors: ['#fffef0', '#ffdfa0'],
  },
  {
    x: 51,
    y: -17,
    d: 98,
    path: 'M-32 -28Q-34 -48 -17 -37Q24 -12 38 21Q44 38 28 35L-30 40Q-42 39 -35 20Z',
    colors: ['#9ff0da', '#139fa7'],
  },
  {
    x: 38,
    y: -89,
    d: 84,
    path: 'M-30 -13C-13 -26 10 -6 27 -13Q40 -15 30 -1C16 22 -12 4 -30 15Z',
    colors: ['#ffe987', '#ffb932'],
  },
  { x: 33, y: 8, d: 248, path: '', colors: [] },
];
const emblem = 'M0 -20Q4 -20 8 -7L20 -4Q24 -2 13 8L14 18Q13 23 0 15L-11 21Q-16 22 -12 6L-21 -3Q-21 -7 -8 -8Z';
function part(c: Brush, i: number, x: number, y: number, s: number, outline = false, wave = 0) {
  const p = parts[i];
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.lineCap = c.lineJoin = 'round';
  if (i === 5) otter(c, -6, 0, 0.48, pawPose('wave', 0.08 + 0.62 * wave), false);
  else if (outline) {
    paint(c, p.path, '#fff9eb69', 10, '#fff9ebad');
    paint(c, p.path, '', 4, '#6544439e');
    if (i === 2) paint(c, emblem, '', 3, '#6544439e');
  } else {
    sticker(c, p.path, p.colors[0], p.colors[1]);
    if (i === 0) {
      paint(c, 'M-97 -1Q-12 13 98 -3M-81 19Q-6 31 81 16', '', 4, '#a45c32');
      paint(c, 'M-92 -23Q-17 -11 86 -24', '', 5, '#ffefc3');
      for (const dx of [-71, 71]) oval(c, dx, -10, 4, 4, '#8b4c38');
    }
    if (i === 2) paint(c, emblem, '#ffca3b', 3, '#c5702c');
    if (i === 3) paint(c, 'M-20 -21Q-1 -9 10 7', '', 5, '#e8fff6');
  }
  c.restore();
}
function ship(c: Brush, box: Box, count: number, wave = 0, rock = 0) {
  c.save();
  c.translate(box.x, box.y);
  c.rotate(rock);
  c.scale(box.w / 240, box.w / 240);
  for (const i of [1, 2, 3, 4, 5, 0]) {
    const p = parts[i];
    if (i === 5 && i >= count) continue;
    part(c, i, p.x, p.y, 1, i >= count, wave);
  }
  c.restore();
}
function circle(c: Brush, b: Box, lit: boolean, opacity: number) {
  c.save();
  c.translate(b.x, b.y);
  c.scale(b.w / 200, b.w / 200);
  c.globalAlpha *= opacity;
  if (lit) {
    const glow = c.createRadialGradient(0, 0, 40, 0, 0, 100);
    glow.addColorStop(0, '#fffceb');
    glow.addColorStop(0.87, '#ffe598');
    glow.addColorStop(1, '#fff5cd00');
    c.fillStyle = glow;
    c.fillRect(-100, -100, 200, 200);
    oval(c, 0, 0, 89, 89, '#fff9ebc4');
    c.lineWidth = 10;
    c.strokeStyle = '#fff9eb';
    c.stroke();
    c.strokeStyle = '#efb739';
    c.lineWidth = 5;
    c.stroke();
  } else {
    c.globalAlpha *= 0.25;
    c.setLineDash([13, 12]);
    c.lineCap = 'round';
    c.lineWidth = 10;
    c.strokeStyle = '#fff9eb';
    c.beginPath();
    c.arc(0, 0, 90, 0, 2 * Math.PI);
    c.stroke();
    c.lineWidth = 6;
    c.strokeStyle = '#321743';
    c.stroke();
  }
  c.restore();
}
function move(c: Brush, b: Box, boat: Box, index: number, p: number, reduced: boolean, alpha: number) {
  const piece = parts[index],
    s = boat.w / 240,
    scale = (b.w * 0.75) / piece.d;
  const to = { x: boat.x + piece.x * s, y: boat.y + piece.y * s };
  c.save();
  c.globalAlpha *= alpha;
  if (reduced) {
    const opacity = c.globalAlpha;
    c.globalAlpha = opacity * (1 - p);
    part(c, index, b.x, b.y, scale * (index === 5 ? 2 : 1));
    c.globalAlpha = opacity * p;
    part(c, index, to.x, to.y, s);
  } else {
    const pos = between(b, to, p);
    part(c, index, pos.x, pos.y, scale * (index === 5 ? 2 : 1) * (1 - p) + s * p);
  }
  c.restore();
}
export function drawTurns(g: Turns, { ctx: c, now, pointer, reduced }: Frame) {
  const age = now - g.since;
  if (g.phase === 'farewell') {
    ship(c, g.boat, 6, 0, reduced ? 0 : Math.sin((Math.PI * age) / 2500) * 0.043);
    return;
  }
  if (pointer) drawHand(c, pointer);
  const coming = g.phase === 'arriving',
    placing = g.phase === 'placing';
  const arrived = ease(age / 800),
    progress = placing ? ease(age / 700) : 0;
  const a = coming ? (g.replay ? 1 - Math.sin(Math.PI * arrived) : arrived) : 1;
  const wave =
    g.index === 5 && placing && age > 700 && !reduced ? Math.sin(ease((age - 700) / 600) * Math.PI) : 0;
  ship(c, g.boat, g.index + Number(progress === 1), wave);
  if (coming && g.index && !g.replay) circle(c, g.other, true, 1 - arrived);
  if (g.index < 5) circle(c, g.other, false, a);
  circle(c, g.target, true, a);
  if (progress < 1) move(c, g.target, g.boat, g.index, progress, reduced, a);
}
export function boatCard(c: Brush) {
  ship(c, { x: 160, y: 119, w: 236, h: 236 }, 6, 0.45);
}
export function boatPreview(c: Brush, t: number, still: boolean) {
  const boat = { x: 200, y: 212, w: 154, h: 154 },
    left = { x: 76, y: 174, w: 92, h: 92 },
    right = { ...left, x: 324 };
  const u = still ? 0.16 : t;
  const piece = u < 0.48 ? 0 : 1;
  const p = ease((Math.min(0.48, u - piece * 0.48) - 0.18) / 0.22);
  ship(c, boat, piece + Number(p >= 1));
  const at = piece ? right : left;
  circle(c, at, true, 1 - p);
  if (p < 1) move(c, at, boat, piece, p, false, 1);
  for (const [i, b] of [left, right].entries()) {
    const reach = i === piece ? ease(Math.min(0.48, u - piece * 0.48) / 0.15) * (1 - p) : 0;
    drawPointer(c, b.x - 8, 258 - 63 * reach, 39);
  }
}
