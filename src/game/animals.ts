import { oval, paint, shading, treasure } from './otter';
import type { Animal } from './fog';
export type Brush = CanvasRenderingContext2D;
export function sticker(c: Brush, path: string, top: string, bottom: string, edge = true) {
  if (edge) paint(c, path, top, 13, '#fff9eb');
  paint(c, path, shading(c, -66, 75, top, bottom), 4.5);
}
export function eye(c: Brush, x: number, y: number) {
  oval(c, x, y, 8.2, 11, '#422d31');
  oval(c, x - 2, y - 4, 3, 3.8, '#fff');
  oval(c, x - 5, y + 16, 10, 5, '#fc9188');
}
export function smile(c: Brush, x: number, y: number) {
  c.save();
  c.translate(x, y);
  paint(c, 'M-10 0Q0 12 10 0', '', 4);
  c.restore();
}
function turtle(c: Brush) {
  const green = ['#c7ec80', '#51bb82'] as const;
  sticker(c, 'M-52 18Q-101 23 -86 53Q-68 72 -31 36Z', ...green);
  sticker(c, 'M-91 16C-97 -89 35 -95 43 16Q-12 61 -91 16Z', '#67ddc2', '#187674');
  paint(c, 'M-90 4Q-43 26 42 6L42 19Q-16 58 -91 19Z', '#ffebae', 4);
  paint(
    c,
    'M-23 -61L-41 -43L-34 -10L-8 -4L8 -26L-3 -54M-41 -43L-73 -39M-34 -10L-46 13M-8 -4L2 12M8 -26L32 -29',
    '',
    4,
    '#256968',
  );
  paint(c, 'M-69 -25Q-58 -42 -51 -41', '', 7, '#b5f5da');
  sticker(c, 'M13 0C11 -65 95 -61 93 -1Q93 44 41 35Q12 28 13 0Z', ...green);
  sticker(c, 'M-21 15C-60 52 -10 88 27 72Q42 65 17 34Q0 8 -21 15Z', ...green);
  eye(c, 54, -10);
  smile(c, 77, 8);
  oval(c, 37, -26, 7, 4, '#f9ffd4');
}
function horse(c: Brush) {
  sticker(c, 'M42 -13Q96 -55 77 -7Q103 10 63 15L39 13Z', '#ffc9ee', '#dc6da0');
  sticker(
    c,
    'M-42 -59Q-54 -99 -23 -86Q-12 -106 5 -80Q35 -86 28 -60Q58 -60 40 -27L6 -15Z',
    '#ffdbf2',
    '#e273af',
  );
  sticker(
    c,
    'M-46 -21Q-71 -7 -74 -30Q-77 -44 -57 -43C-57 -94 32 -94 29 -42Q28 -21 44 5C75 73 -6 117 -29 73C-48 37 2 28 4 52Q5 62 -8 60Q-5 79 13 58Q28 39 -5 22Q-23 15 -15 -8Q-37 -5 -46 -21Z',
    '#e9caff',
    '#9463d8',
  );
  paint(c, 'M-11 -6Q18 -15 27 29Q32 42 18 54Q20 37 -6 22Q-19 12 -11 -6Z', '#ffe6b5', 3);
  paint(c, 'M-12 5L13 -1M-8 15L21 11M6 27L24 22', '', 3, '#c78279');
  eye(c, -26, -42);
  smile(c, -38, -27);
  paint(c, 'M-36 -61Q-25 -69 -17 -66', '', 6, '#fff5ff');
}
function crab(c: Brush) {
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    for (const y of [15, 37, 57]) {
      c.save();
      c.translate(0, y);
      sticker(c, 'M42 -6Q92 -21 84 9Q76 20 62 10L39 14Z', '#ffae84', '#d24d4b');
      c.restore();
    }
    sticker(
      c,
      'M42 5Q67 -6 57 -24C14 -46 49 -85 57 -61L65 -49Q78 -85 90 -55Q102 -27 77 -19Q92 2 55 27Z',
      '#ffbb87',
      '#ec5152',
    );
    oval(c, 78, -43, 4, 7, '#ffe4bc');
    c.restore();
  }
  sticker(
    c,
    'M-67 13Q-69 -16 -42 -24C-67 -78 -9 -78 -18 -32L18 -32C9 -78 67 -78 42 -24Q88 -6 60 47C36 90 -64 76 -67 13Z',
    '#ffab73',
    '#ee5257',
  );
  oval(c, 0, 41, 43, 22, '#ffefc2');
  for (const d of [-1, 1]) eye(c, 31 * d, -45);
  smile(c, 0, -6);
}
export function animal(c: Brush, key: Animal, x: number, y: number, diameter: number) {
  c.save();
  c.translate(x, y);
  c.scale(diameter / 204, diameter / 204);
  c.lineJoin = c.lineCap = 'round';
  if (key === 'peixe') {
    c.scale(1, 1.22);
    c.translate(0, 10);
    treasure(c, true, 0, 0, 100);
  } else if (key === 'tartaruga') turtle(c);
  else if (key === 'cavalo-marinho') {
    c.scale(1.08, 1);
    horse(c);
  } else crab(c);
  c.restore();
}
