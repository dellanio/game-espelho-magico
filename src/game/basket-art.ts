import { eye, smile, sticker, type Brush } from './animals';
import { ease, oval, paint, shading, treasure } from './otter';
import { between, type Box } from './space';
import { type Basket, order, type Piece } from './basket';
import type { Frame } from './round';
import { drawHand, drawPointer } from './scene';

const fan =
  'M-34 72L-83 10Q-107 -28 -75 -37Q-71 -70 -35 -63Q-10 -98 20 -68Q57 -80 66 -45Q109 -39 85 7L36 72Q0 92 -34 72Z';
const star =
  'M-16 -65Q0 -114 16 -65L32 -31L70 -26Q113 -19 74 12L49 31L57 63Q67 109 28 78L0 60L-32 80Q-68 102 -55 54L-48 29L-75 7Q-113 -23 -64 -29L-29 -33Z';
export function shell(c: Brush, x: number, y: number, d: number) {
  c.save();
  c.translate(x, y);
  c.scale(d / 208, d / 208);
  c.lineJoin = c.lineCap = 'round';
  sticker(c, fan, '#ffe1fd', '#a276dd');
  paint(
    c,
    'M-75 -35Q-58 -38 -24 54M-36 -62Q-14 -58 -9 52M21 -65Q6 -38 7 52M66 -44Q49 -40 24 54',
    '',
    8,
    '#ac72c88f',
  );
  paint(c, 'M-60 -42Q-56 -52 -46 -51M-21 -61Q-15 -72 -3 -71', '', 7, '#fff9ef');
  paint(c, 'M-31 55Q0 47 31 55L40 72Q0 93 -40 72Z', '#faacd8', 4);
  for (const dir of [-1, 1]) eye(c, dir * 30, 0);
  smile(c, 0, 15);
  c.restore();
}
function item(c: Brush, key: Piece, b: Box) {
  if (key === 'estrela') treasure(c, false, b.x, b.y, b.w * 0.5);
  else shell(c, b.x, b.y, b.w);
}
function rim(c: Brush, b: Box) {
  c.save();
  c.translate(b.x, b.y);
  c.scale(b.w / 200, b.h / 160);
  c.lineCap = c.lineJoin = 'round';
  oval(c, 0, -34, 99, 39, '#fff9eb');
  oval(c, 0, -34, 94, 35, '#c48043', 4);
  oval(c, 0, -32, 86, 29, '#985533');
  c.restore();
}
function front(c: Brush, b: Box, key: Piece, n: number, light = 0) {
  c.save();
  c.translate(b.x, b.y);
  c.scale(b.w / 200, b.h / 160);
  c.lineJoin = c.lineCap = 'round';
  sticker(c, 'M-90 -34Q0 15 90 -34L82 37Q80 75 0 73Q-79 74 -82 36Z', '#ffe6a6', '#c47a3d');
  paint(
    c,
    'M-81 20Q0 51 81 20M-76 43Q0 72 76 43M-56 -1L-52 57M-23 2L-21 67M23 2L21 67M56 -1L52 57',
    '',
    5,
    '#99532e77',
  );
  const gold = key === 'estrela';
  const border =
    'M-95 -36C-95 -80 94 -82 95 -36L94 -23C90 19 -92 18 -94 -23ZM-80 -36C-80 -61 80 -61 80 -36C80 -7 -80 -7 -80 -36Z';
  const path = new Path2D(border);
  c.fillStyle = shading(c, -65, -4, gold ? '#fff499' : '#f8dffe', gold ? '#f9a52d' : '#ac6fdb');
  c.fill(path, 'evenodd');
  c.lineWidth = 4;
  c.strokeStyle = '#4c302f';
  c.stroke(path);
  paint(c, 'M-49 -59Q-25 -65 1 -64', '', 4, '#fffbe6');
  c.beginPath();
  c.roundRect(-70, 5, 140, 52, 19);
  c.fillStyle = '#fff8e1';
  c.fill();
  c.stroke();
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 43;
    if (i < n) item(c, key, { x, y: 30, w: 40, h: 40 });
    else {
      c.save();
      c.translate(x, 30);
      c.scale(0.193, 0.193);
      paint(c, gold ? star : fan, '', 13);
      c.restore();
    }
  }
  if (light > 0) {
    c.globalAlpha *= light * 0.25;
    oval(c, 0, 9, 90, 66, '#ffffe9');
  }
  c.restore();
}
export function drawBasket(g: Basket, { ctx: c, now, pointer, reduced }: Frame) {
  const age = now - g.since,
    finish = g.phase === 'farewell',
    delivery = g.phase === 'delivering',
    back = g.phase === 'returning';
  const baskets = [g.left, g.right];
  if (pointer && !finish) drawHand(c, pointer);
  const alpha = (i: number) => (i === 1 && g.index === 2 && g.phase === 'arriving' ? ease(age / 800) : 1);
  function layer(facing: boolean) {
    for (const [i, box] of baskets.entries()) {
      if (i === 1 && g.index < 2) continue;
      const key = i === 0 ? 'estrela' : 'concha';
      const count = order
        .slice(0, g.index + Number(delivery && age >= g.duration))
        .filter((k) => k === key).length;
      function draw(b: Box, a: number) {
        c.save();
        c.globalAlpha = a * alpha(i);
        if (facing)
          front(
            c,
            b,
            key,
            count,
            g.hint !== undefined && key === g.cue ? Math.sin((Math.PI * (now - g.hint)) / 1200) : 0,
          );
        else rim(c, b);
        c.restore();
      }
      if (finish) {
        const t = ease(age / 650);
        if (reduced) {
          draw(box, 1 - t);
          draw(g.end[i], t);
        } else draw(between(box, g.end[i], t), 1);
      } else draw(box, 1);
    }
  }
  layer(false);
  if (!delivery) layer(true);
  if (!finish) {
    function show(b: Box, a: number) {
      c.save();
      c.globalAlpha = a;
      item(c, g.cue, b);
      c.restore();
    }
    if (delivery || back) {
      const t = ease(age / (delivery ? g.duration : 600));
      const to = back ? g.origin : { ...g.target, y: g.target.y + g.target.h * 0.11 };
      if (reduced) {
        show(g.from, 1 - t);
        if (back) show(g.origin, t);
      } else show(g.route(to, t), delivery ? 1 - ease((t - 0.76) / 0.24) : 1);
    } else show(g.object, g.phase === 'arriving' ? ease((age - g.delay) / 400) : 1);
  }
  if (delivery) layer(true);
}
export function basketCard(c: Brush) {
  const box = { x: 149, y: 148, w: 196, h: 153 };
  rim(c, box);
  treasure(c, false, 173, 78, 74);
  front(c, box, 'estrela', 1);
}
export function basketPreview(c: Brush, t: number, still: boolean) {
  const box = { x: 130, y: 286, w: 168, h: 134 },
    p = still ? 0.5 : ease((t - 0.25) / 0.48);
  const star = between({ x: 257, y: 134, w: 114, h: 114 }, box, p);
  c.save();
  c.globalAlpha *= 1 - ease((t - 0.61) / 0.16);
  drawPointer(c, star.x - 16, star.y + 42 - ease(t / 0.25) * 88, 53);
  c.restore();
  rim(c, box);
  item(c, 'estrela', star);
  front(c, box, 'estrela', p === 1 ? 1 : 0);
}
