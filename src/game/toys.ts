import { oval, paint, shading } from './otter';
import type { Brush } from './animals';
import type { Vec2 } from '../core/types';

export function local(c: Brush, p: Vec2, size: number, draw: () => void, rotation = 0) {
  c.save();
  c.translate(p.x, p.y);
  c.rotate(rotation);
  c.scale(size / 200, size / 200);
  c.lineCap = c.lineJoin = 'round';
  draw();
  c.restore();
}
export function sticker(c: Brush, path: string, light: string, dark: string) {
  paint(c, path, light, 13, '#fff9ed');
  paint(c, path, shading(c, -80, 80, light, dark), 4.7);
}
export function heart(c: Brush, p: Vec2, size: number) {
  local(c, p, size, () => sticker(c, 'M0-36C-65-125-156-10 0 87C156-10 65-125 0-36Z', '#ffb4bd', '#eb5170'));
}
export function face(c: Brush, y: number, closed: boolean, open = false) {
  c.save();
  c.translate(0, y);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    oval(c, 47, 14, 13, 7, '#f5817e99');
    if (closed) paint(c, 'M19 0Q28-16 37 0', '', 5);
    else {
      oval(c, 28, -3, 8, 11, '#452d42');
      oval(c, 26, -7, 3, 3.5, 'white');
    }
    c.restore();
  }
  if (open) paint(c, 'M-15 10Q0 15 15 10C13 40-13 40-15 10Z', '#b9545e', 4);
  else paint(c, 'M-10 11Q0 23 10 11', '', 4);
  c.restore();
}

export function bunny(c: Brush, p: Vec2, size: number, color: number, happy: boolean, open = false) {
  local(c, p, size, () => {
    const light = ['#ffedcd', '#fffdf3', '#eac0a2'][color];
    const dark = ['#e9ad72', '#f5dece', '#bf8166'][color];
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      sticker(c, 'M12-20C7-110 54-114 52-69Q51-43 39-17Z', light, dark);
      paint(c, 'M22-27Q22-80 40-81Q49-69 33-28Z', '#ffacaa');
      c.restore();
    }
    sticker(c, 'M-73 24C-73-68 73-68 73 24C100 109-100 109-73 24Z', light, dark);
    oval(c, 0, 39, 39, 26, '#fff8de');
    face(c, 20, happy, open);
    paint(c, 'M-7 22Q0 18 7 22Q3 30 0 29Q-3 30-7 22Z', '#975357');
    for (const side of [-1, 1]) oval(c, side * 43, 76, 20, 13, light, 4);
    if (color !== 2) {
      paint(c, 'M32-32Q2-61 7-29Q4-15 32-28Q63-13 57-41Q51-55 32-32Z', color ? '#8b76d1' : '#ef7a7c', 3);
      oval(c, 32, -30, 7, 8, '#ffd371', 3);
    }
  });
}

export function snack(c: Brush, k: number, p: Vec2, size: number) {
  local(
    c,
    p,
    size,
    () => {
      if (k === 0) {
        sticker(c, 'M-23-25Q-40-82-21-85Q-11-84-6-58Q9-117 19-60Q62-95 30-25Z', '#9edd5b', '#59ab45');
        sticker(c, 'M-51-12Q-54-48 0-42Q61-48 46-7C16 118-15 124-51-12Z', '#ffce5e', '#ef6633');
        paint(c, 'M-44 2L-22 7M35 19L15 24M-24 45L-8 47', '', 5, '#ba512b');
      } else if (k === 1) {
        sticker(c, 'M0-36C63-79 94 2 47 67Q36 84 0 72C-79 104-104-85 0-36Z', '#ff9b9a', '#dc3659');
        paint(c, 'M0-31Q-1-66-15-78', '', 9);
        paint(c, 'M0-49Q1-93 49-80Q45-46 0-49Z', '#8ccb61', 4);
      } else {
        sticker(c, 'M-66-6Q-76-57 0-53Q77-57 65-6Q7 176-66-6Z', '#ff949c', '#e43663');
        paint(
          c,
          'M0-52Q-33-89-56-60L-35-45L-63-29L-18-33L-6-13L13-35L52-25L36-44L56-69Q24-80 0-52Z',
          '#7fbc57',
          4,
        );
        for (const [x, y] of [
          [-30, 4],
          [0, 11],
          [33, 0],
          [-15, 40],
          [13, 39],
        ])
          oval(c, x, y, 3.6, 6, '#ffe683');
      }
      oval(c, -32, -12, 7, 11, '#fff8cab3');
    },
    k === 0 ? 0.42 : -0.1,
  );
}

const wingColors = ['#56cce8', '#ef83bd', '#ffac3c'];

export function flower(c: Brush, p: Vec2, size: number, k: number, matching = false) {
  local(c, p, size, () => {
    const main = matching ? wingColors[k] : ['#fffdf1', '#ffcd50', '#ff8ea6'][k];
    const petals = [8, 11, 6][k];
    for (let pass = 0; pass < 2; pass++)
      for (let i = 0; i < petals; i++) {
        c.save();
        c.rotate((i * 2 * Math.PI) / petals);
        const path = 'M-15-15C-97-116 97-116 15-15Z';
        paint(c, path, main, pass ? 3 : 12, pass ? '#844a3c' : '#fff9e9');
        c.restore();
      }
    oval(c, 0, 0, 40, 40, k === 1 ? '#a65f3b' : '#ffbf36', 4);
    oval(c, -12, -9, 9, 7, '#fff6b5aa');
    for (const x of [-14, 14]) oval(c, x, 4, 4, 6, '#492b2c');
    paint(c, 'M-5 14Q0 19 5 14', '', 3);
  });
}

export function butterfly(c: Brush, p: Vec2, size: number, k: number, beat: number) {
  local(c, p, size, () => {
    const shade = wingColors[k];
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side * (0.82 + 0.17 * beat), 1);
      sticker(c, 'M7 4Q67-20 69 32C73 93 7 86 7 4Z', '#fff2a9', shade);
      sticker(c, 'M5 13C-4-76 111-111 92-31Q88 10 5 13Z', '#fff5db', shade);
      paint(c, 'M14 0Q35-57 78-60Q75-8 14 0Z', shade);
      oval(c, 58, -37, 11, 13, '#fff8de');
      oval(c, 37, 38, 13, 14, '#fff0be', 3);
      paint(c, 'M6-14Q11-57 28-64', '', 4);
      oval(c, 28, -65, 6, 6, '#573347');
      c.restore();
    }
    oval(c, 0, 20, 12, 37, '#7953a4', 4);
    oval(c, 0, -9, 21, 20, '#ffda82', 4);
    for (const x of [-8, 8]) oval(c, x, -12, 3, 5, '#492d45');
    paint(c, 'M-4-2Q0 2 4-2', '', 2.8);
  });
}
