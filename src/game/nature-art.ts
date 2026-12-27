import type { Brush } from './animals';
import type { Frame } from './round';
import { ease, oval, paint, treasure } from './otter';
import { flower, snack, bunny, butterfly, heart, local, sticker } from './toys';
import { drawHand, drawPointer } from './scene';
import { inks, type Garden, type Painting, type Aquarium, type Feeding, type Butterflies } from './nature';
import { between } from './space';
import type { Vec2 } from '../core/types';
import { square } from './playfield';

function pot(c: Brush, p: Vec2, size: number, k: number, growth: number) {
  local(c, p, size, () => {
    const y = -17 - growth * 92;
    c.beginPath();
    c.moveTo(0, 26);
    c.quadraticCurveTo(20, -13, 1, y);
    c.strokeStyle = '#fff9ee';
    c.lineWidth = 11;
    c.stroke();
    c.strokeStyle = '#21816b';
    c.lineWidth = 6;
    c.stroke();
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      c.translate(6, -growth * 19);
      sticker(c, 'M0 3Q-1-37 53-41Q47 0 0 3Z', '#bded77', '#51b783');
      c.restore();
    }
    if (growth > 0) flower(c, { x: 1, y }, growth * 124, k);
    sticker(c, 'M-56 13H56L44 69Q43 84 0 84T-44 69Z', '#ffc882', '#df7951');
    sticker(c, 'M-60 9Q-66 7-62 29Q0 39 62 29Q66 7 60 9Z', '#ffd598', '#f89d66');
    heart(c, { x: 0, y: 58 }, 36);
  });
}
function can(c: Brush, p: Vec2, size: number, tilt: number) {
  local(
    c,
    p,
    size,
    () => {
      paint(c, 'M42-18C99-61 97 49 39 30', '', 22, '#fff9ec');
      paint(c, 'M42-18C99-61 97 49 39 30', '', 14);
      paint(c, 'M42-18C99-61 97 49 39 30', '', 8, '#5bccbd');
      sticker(c, 'M-23 32Q-53 20-81-43L-68-49Q-34-19-16-14Z', '#98f4dc', '#2baba8');
      sticker(c, 'M-36-33L46-39Q63 3 49 46Q14 74-35 48Q-46 4-36-33Z', '#8df1dc', '#2199a8');
      oval(c, 5, -36, 42, 10, '#176e84', 4);
      paint(c, 'M-93-37L-64-61', '', 11, '#4d4758');
      flower(c, { x: 5, y: 13 }, 58, 0);
    },
    tilt,
  );
}

export function drawGarden(g: Garden, { ctx: c, pointer, now, reduced }: Frame) {
  if (pointer) drawHand(c, pointer);
  const pots = g.pots,
    f = g.field;
  pots.forEach((p, i) => pot(c, p, p.w, i, ease(g.growth[i])));
  if (g.phase === 'farewell') return;
  const size = f.m * 0.23;
  const target = g.active >= 0 ? pots[g.active] : undefined;
  const p = g.point ?? f.box(0.5, 0.25, size);
  const at = f.inside({ x: p.x + size * 0.51, y: p.y - size * 0.72 }, size);
  if (target) {
    for (let i = 0; i < 3; i++) {
      const t = reduced ? (i + 1) / 4 : (now / 920 + i / 3) % 1;
      const drop = between(
        square(at.x - size * 0.46, at.y, size),
        { x: target.x, y: target.y - target.w * 0.06 },
        t,
      );
      oval(c, drop.x, drop.y, size * 0.031, size * 0.048, '#75dffe', 1.6);
    }
  }
  can(c, at, size, target && !reduced ? -0.6 : 0);
}

export function drawButterflies(g: Butterflies, { ctx: c, pointer, now, reduced }: Frame) {
  if (pointer) drawHand(c, pointer);
  const f = g.field,
    t = reduced ? 0 : now / 1000,
    size = f.m * 0.235;
  const homes = f.row(3, f.m * 0.2, 0.83);
  const landed = g.phase === 'landed';
  const done = g.count - Number(landed);
  homes.forEach((b, i) => {
    flower(c, b, b.w * 0.75, i);
    if (i < done) butterfly(c, { x: b.x, y: b.y - b.w * 0.53 }, b.w * 0.92, i, Math.sin(3 * t + i));
  });
  if (done === 3) return;
  if (g.phase === 'waiting') {
    // A próxima visitante espera em outro ponto até a criança mudar a mão de lugar.
    const next = f.box((g.point?.x ?? 0) < f.w / 2 ? 0.69 : 0.31, 0.28, size);
    butterfly(c, next, size, done, Math.sin(3 * t));
    drawPointer(c, next.x - size * 0.12, next.y + size * 0.37, Math.min(size * 0.4, f.height * 0.13));
    return;
  }
  const start = f.box(0.5 + 0.085 * Math.sin(t), 0.26 + 0.045 * Math.cos(1.6 * t), size);
  if (!g.point) {
    drawPointer(c, f.w * 0.5 - size * 0.13, f.top + f.height * 0.42, Math.min(size * 0.47, f.height * 0.16));
  }
  const point = g.point ? f.inside({ x: g.point.x, y: g.point.y - size * 0.16 }, size) : start;
  const progress = landed ? 1 : g.phase === 'approaching' ? ease((now - g.since) / 950) : 0;
  if (reduced && !landed) {
    c.save();
    c.globalAlpha = 1 - progress;
    butterfly(c, start, size, done, 0);
    c.restore();
    c.save();
    c.globalAlpha = progress;
    butterfly(c, point, size, done, 0);
    c.restore();
  } else butterfly(c, between(start, point, progress), size, done, Math.sin(t * (landed ? 3 : 6)));
}

function tool(c: Brush, p: Vec2, size: number, k: number, selected = false) {
  local(c, p, size, () => {
    oval(c, 0, 0, 92, 92, selected ? '#ffe376' : '#fff8e8', 5);
    if (k === 4) {
      c.rotate(-0.52);
      sticker(c, 'M-37-54H37V50H-37Z', '#ffb5cf', '#e67398');
      paint(c, 'M-37 4H37V50H-37Z', '#aee0e7', 4);
    } else {
      oval(c, 0, 0, 67, 67, inks[k], 3.5);
      oval(c, -25, -31, 17, 10, '#ffffff99');
      if (selected) paint(c, 'M-26 2L-6 22L32-21', '', 11, '#fffaf0');
    }
  });
}
function pencil(c: Brush, p: Vec2, size: number, k: number) {
  local(
    c,
    p,
    size,
    () => {
      sticker(c, 'M-22 2V-100Q0-121 22-100V2L0 43Z', inks[k], '#fff2d4');
      paint(c, 'M-22-3H22L0 43Z', '#ffdb9a', 4);
      paint(c, 'M-11 22H11L0 43Z', inks[k], 3);
      paint(c, 'M-11-89V-20', '', 5, '#ffffff99');
    },
    0.55,
  );
}
export function drawPainting(g: Painting, { ctx: c, pointer }: Frame) {
  const f = g.field;
  if (g.ink) c.drawImage(g.ink, 0, f.top, f.w, f.height);
  if (pointer) drawHand(c, pointer);
  if (g.stroke) {
    const p = g.stroke.to;
    pencil(c, { x: p.x + f.m * 0.026, y: p.y - f.m * 0.045 }, f.m * 0.24, g.color);
  }
  g.tools.forEach((b, k) => tool(c, b, b.w, k, k === g.color));
}
function fish(c: Brush, p: Vec2, size: number, k: number, right = true, tilt = 0) {
  local(
    c,
    p,
    size,
    () => {
      if (!right) c.scale(-1, 1);
      if (!k) {
        treasure(c, true, 0, 0, 95);
        return;
      }
      const sea = k === 1;
      const top = sea ? '#b7f4ff' : '#ffceef',
        base = sea ? '#458ad6' : '#b172d8';
      sticker(c, 'M-38-5L-90-47Q-75-7-91 45L-36 18Z', top, base);
      sticker(c, 'M-32-20Q-46-103 31-61L39-23M-30 28Q-34 80 27 64L42 16Z', '#ffdd72', '#ff9354');
      sticker(c, 'M-69 0C-37-82 84-70 88 0C86 64-29 78-69 0Z', top, base);
      if (sea) paint(c, 'M-25-43Q-44 0-26 41M-3-49Q-19 0-6 49', '', 10, '#fff1af');
      else
        for (const [x, y] of [
          [-31, -11],
          [-9, -30],
          [6, -15],
        ])
          oval(c, x, y, 6, 6, '#fff5c7');
      paint(c, 'M6 1Q-48 6-21 29Q4 37 6 1Z', top, 4);
      oval(c, 44, -9, 10, 13, '#452d39');
      oval(c, 41, -14, 4, 4, 'white');
      oval(c, 41, 13, 10, 6, '#fa8c93');
      paint(c, 'M58 9Q66 17 75 7', '', 4);
    },
    tilt,
  );
}
export function drawAquarium(g: Aquarium, { ctx: c, now, reduced, pointer }: Frame) {
  const t = reduced ? 0 : now / 1000,
    f = g.field;
  c.save();
  const water = c.createLinearGradient(0, 0, 0, innerHeight);
  water.addColorStop(0, '#3bcee110');
  water.addColorStop(1, '#0086a544');
  c.fillStyle = water;
  c.fillRect(0, 0, innerWidth, innerHeight);
  for (const side of [0, 1]) {
    local(c, { x: side * f.w, y: innerHeight }, f.m * 0.56, () => {
      if (side) c.scale(-1, 1);
      for (const i of [0, 1, 2]) {
        c.save();
        c.rotate(0.4 * i + 0.035 * Math.sin(1.8 * t));
        paint(c, 'M0 0Q-31-37 0-111Q31-66 0 0Z', i === 1 ? '#57c9ad' : '#299da3', 2, '#267d88');
        c.restore();
      }
    });
    for (let i = 0; i < 5; i++) {
      const y = f.bottom - ((t * 0.05 + i / 5) % 1) * f.height;
      const x = (side ? 0.95 : 0.05) * f.w + Math.sin(i * 3 + t) * 0.03 * f.m;
      const r = f.m * (0.009 + i * 0.003);
      oval(c, x, y, r, r, '#ffffff42');
      c.strokeStyle = '#ffffffe0';
      c.lineWidth = 1.5;
      c.stroke();
    }
  }
  c.restore();
  if (pointer) drawHand(c, pointer);
  if (g.point && g.phase === 'feeding') {
    const u = ease((now - g.since) / 1400);
    for (let i = 0; i < 5; i++) {
      const pos = between(square(g.point.x, g.point.y, 1), g.fish[i % 3], reduced ? 0 : u);
      oval(c, pos.x + (i - 2) * f.m * 0.018, pos.y, f.m * 0.012, f.m * 0.012, '#ffcb68', 1.5);
    }
  }
  g.fish.forEach((p, k) => fish(c, p, p.w, k, p.x < (g.point?.x ?? f.w / 2), Math.sin(t * 3 + k) * 0.075));
}
export function drawFeeding(g: Feeding, { ctx: c, now, reduced, pointer }: Frame) {
  if (pointer) drawHand(c, pointer);
  const b = g.mouth,
    eating = g.phase === 'eating',
    happy = eating || g.phase === 'farewell';
  const size = Math.min(b.w * 1.93, (b.y - g.field.top) * 1.37);
  const p = { x: b.x, y: b.y - size * 0.19 };
  const chew = eating && !reduced ? Math.sin((now - g.since) / 120) * 0.03 : 0;
  bunny(c, p, size * (1 + chew), 0, happy, !happy && g.index >= 0);
  if (happy) heart(c, { x: p.x + size * 0.41, y: p.y - size * 0.19 }, size * 0.23);
  g.food.forEach((item, i) => {
    if (!g.eaten.has(i) && (!g.object || g.index !== i)) {
      oval(c, item.x, item.y, item.w * 0.49, item.w * 0.49, i === g.index ? '#ffe48f' : '#fff8e8', 2.4);
      snack(c, i, item, item.w * 0.85);
    }
  });
  if (g.object) snack(c, g.index, g.object, g.food[0].w);
  if (eating) {
    c.save();
    c.globalAlpha = 1 - ease((now - g.since) / 550);
    snack(c, g.index, b, b.w * 0.62);
    c.restore();
  }
}

export const natureGallery = {
  borboletas: {
    card(c: Brush) {
      butterfly(c, { x: 160, y: 126 }, 273, 0, 1);
    },
    preview(c: Brush, t: number, still: boolean) {
      const u = still ? 1 : ease((t - 0.13) / 0.5);
      drawPointer(c, 174, 196, 100);
      butterfly(c, { x: 147 + u * 56, y: 106 + u * 101 }, 171, 0, still ? 1 : Math.sin(t * 28));
    },
  },
  pintura: {
    card(c: Brush) {
      for (let i = 0; i < 3; i++) tool(c, { x: 89 + i * 67, y: 158 }, 84, i);
      pencil(c, { x: 175, y: 91 }, 183, 3);
    },
    preview(c: Brush, t: number, still: boolean) {
      const u = still ? 0.79 : ease((t - 0.05) / 0.76);
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.arc(198, 263, 130 - 22 * i, Math.PI, Math.PI * (1 + u));
        c.strokeStyle = inks[i];
        c.lineWidth = 22;
        c.lineCap = 'round';
        c.stroke();
      }
      pencil(c, { x: 218 - 119 * Math.cos(u * Math.PI), y: 238 - 119 * Math.sin(u * Math.PI) }, 166, 0);
    },
  },
  jardim: {
    card(c: Brush) {
      pot(c, { x: 163, y: 151 }, 179, 2, 1);
    },
    preview(c: Brush, t: number, still: boolean) {
      const u = still ? 1 : ease((t - 0.13) / 0.57);
      pot(c, { x: 154, y: 270 }, 189, 1, u);
      can(c, { x: 292, y: 147 }, 129, still ? -0.4 : -0.62 * Math.sin(t * Math.PI));
    },
  },
  aquario: {
    card(c: Brush) {
      fish(c, { x: 130, y: 105 }, 192, 1);
      fish(c, { x: 215, y: 163 }, 140, 0, false);
    },
    preview(c: Brush, t: number, still: boolean) {
      const u = still ? 0.48 : ease(t);
      fish(c, { x: 116 + u * 59, y: 157 }, 151, 1);
      fish(c, { x: 260 - u * 27, y: 272 }, 143, 0, false);
      drawPointer(c, 215 + u * 53, 151, 75);
    },
  },
  alimentar: {
    card(c: Brush) {
      bunny(c, { x: 140, y: 115 }, 223, 0, false, true);
      snack(c, 0, { x: 234, y: 155 }, 132);
    },
    preview(c: Brush, t: number, still: boolean) {
      const u = still ? 0.39 : ease((t - 0.12) / 0.54);
      bunny(c, { x: 201, y: 150 }, 232, 0, u === 1, u !== 1);
      if (u === 1) heart(c, { x: 308, y: 123 }, 60);
      else snack(c, 0, { x: 124 + 78 * u, y: 314 - 120 * u }, 107);
    },
  },
};
