import type { Cue, Imitate } from './imitate';

type Brush = CanvasRenderingContext2D;
const ink = '#4c302f';
const paths = new Map<string, Path2D>();
export function paint(c: Brush, svg: string, fill: string | CanvasGradient, width = 0, line = ink) {
  let shape = paths.get(svg);
  if (!shape) {
    shape = new Path2D(svg);
    paths.set(svg, shape);
  }
  if (fill) {
    c.fillStyle = fill;
    c.fill(shape);
  }
  if (width) {
    c.strokeStyle = line;
    c.lineWidth = width;
    c.stroke(shape);
  }
}

export function shading(c: Brush, y: number, bottom: number, topColor: string, bottomColor: string) {
  const g = c.createLinearGradient(0, y, 0, bottom);
  g.addColorStop(0, topColor);
  g.addColorStop(1, bottomColor);
  return g;
}

export function oval(c: Brush, x: number, y: number, rx: number, ry: number, fill: string, line = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
  if (line) {
    c.strokeStyle = ink;
    c.lineWidth = line;
    c.stroke();
  }
}

export const ease = (t: number) => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};

export function heartOpacity(age: number) {
  return ease(age / 280) * (1 - ease((age - 1850) / 440));
}

/** Posição na demonstração, de 0 a 1. O aceno volta ao início. */
export function pose(g: Imitate, now: number, reduced: boolean) {
  const t = Math.max(0, now - g.demonstrationAt);
  if (g.cue === 'wave') {
    if (reduced) return Number(t >= 750 && t < 1630);
    return ease((t - 220) / 870) - ease((t - 1100) / 870);
  }
  if (g.cue === 'circle') {
    if (reduced) return Math.min(1, Math.floor(t / 760) / 4);
    return ease((t - 350) / 2850);
  }
  return reduced ? Number(t >= 850) : ease((t - 350) / 1150);
}

// O centro da palma é o ponto que a criança acompanha. Valores relativos ao ombro.
export function pawPose(cue: Cue, p: number) {
  switch (cue) {
    case 'raise':
    case 'lower': {
      const up = cue === 'raise' ? p : 1 - p;
      return { x: 53 + 18 * Math.sin(up * Math.PI), y: 38 - 125 * up, tilt: 0.78 - 0.58 * up };
    }
    case 'wave':
      return { x: 37 + 65 * p, y: -76 + 14 * p, tilt: -0.25 + 1.06 * p };
    case 'reach':
      return { x: 47 + 84 * p, y: -11, tilt: 0.18 + 0.95 * p };
    case 'circle': {
      const a = p * Math.PI * 2;
      return { x: 84 + 38 * Math.sin(a), y: -15 - 38 * Math.cos(a), tilt: 0.42 + 0.33 * Math.sin(a) };
    }
  }
}

/** O mesmo desenho vai na lontra e nas palmas detectadas. */
export function paw(c: Brush, x: number, y: number, radius: number, tilt: number) {
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(radius / 35, radius / 35);
  c.lineCap = c.lineJoin = 'round';
  const fur =
    'M-28 9C-42 -3 -34 -24 -22 -19C-22 -33 -7 -39 0 -28C10 -40 24 -30 22 -17C35 -21 40 -2 29 9C26 39 -24 41 -28 9Z';
  paint(c, fur, '#fff3d9', 9, '#fff9eb');
  paint(c, fur, shading(c, -30, 30, '#ffbd71', '#ba5835'), 3.1);
  paint(c, 'M-20 12Q-18 20 -9 23M13 21Q18 19 20 14', '', 3.3, '#ffbd79');
  const pad = 'M-14 3C-9 -5 9 -5 14 3C23 18 8 20 0 16C-8 20 -23 18 -14 3Z';
  paint(c, pad, shading(c, 0, 18, '#964938', '#71342c'), 1.7, '#632e2a');
  paint(c, 'M-8 3Q-5 1 -2 1', '', 2.5, '#d67b5b');
  for (const [u, v] of [
    [-24, -7],
    [-10, -20],
    [10, -20],
    [24, -7],
  ]) {
    oval(c, u, v, 5.9, 7.1, '#803a2e');
    oval(c, u - 1.4, v - 2.7, 2.1, 1.55, '#d77c5b');
  }
  c.restore();
}

// A seta permanece ao lado do gesto enquanto a lontra espera, inclusive sem animação.
const direction: Record<Cue, string> = {
  raise: 'M169 45V-34M153 -18L169 -35L185 -18',
  lower: 'M169 -35V44M153 28L169 45L185 28',
  wave: 'M87 -91Q129 -108 172 -91M98 -109L86 -91L106 -82M161 -109L173 -91L153 -82',
  reach: 'M96 -39H180M163 -55L181 -39L163 -23',
  circle: 'M147 -88A29 29 0 1 1 144 -114M148 -133L146 -112L125 -115',
};
export function guide(c: Brush, cue: Cue, x: number, y: number, scale: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.lineCap = c.lineJoin = 'round';
  paint(c, direction[cue], '', 18, '#fffbed');
  paint(c, direction[cue], '', 12, '#684026');
  paint(c, direction[cue], '', 7, '#ffcf57');
  c.restore();
}

/** Lontra em coordenadas locais, com a pata articulada a partir do ombro. */
export function otter(
  c: Brush,
  x: number,
  y: number,
  scale: number,
  armPose: number | ReturnType<typeof pawPose>,
  happy: boolean,
  pointing = false,
  heart = 1,
) {
  c.save();
  c.translate(x, y);
  c.scale(scale, Math.abs(scale));
  c.lineCap = c.lineJoin = 'round';
  const fur = shading(c, -72, 86, '#ffc075', '#ae5130');
  const cream = shading(c, -15, 85, '#fff9dd', '#ffd28c');
  const body = 'M-50 68Q-52 9 0 6Q50 10 50 68C50 107 -49 107 -50 68Z';
  const head =
    'M-66 -15Q-62 -59 -20 -65Q-23 -73 -27 -76Q-14 -78 -6 -69Q-4 -78 10 -80L6 -68Q60 -64 66 -15C85 44 -85 44 -66 -15Z';
  paint(c, body, fur, 10, '#fff9eb');
  paint(c, body, fur, 3);
  oval(c, 0, 62, 33, 29, '#ffdead');
  oval(c, -42, 77, 20, 16, '#9c4b32', 3);
  oval(c, 42, 77, 20, 16, '#9c4b32', 3);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    oval(c, 47, 80, 10, 6, '#6c3531');
    oval(c, 40, 70, 3, 3, '#67322c');
    oval(c, 50, 71, 3, 3, '#67322c');
    oval(c, 53, -46, 19, 19, '#fff9eb', 1);
    oval(c, 53, -46, 16, 16, '#dc8247', 3);
    oval(c, 53, -46, 10, 10, '#84402e');
    c.restore();
  }
  // Laço marinho, com uma pequena estrela na dobra.
  paint(c, 'M-36 25Q-49 38 -47 62Q-26 60 -22 33Z', '#079d98', 3);
  paint(c, 'M-51 8Q-55 44 0 41Q55 42 51 8Z', shading(c, 21, 40, '#008889', '#42ddd0'), 3);
  paint(c, 'M-31 20L-26 29L-16 31L-24 38L-23 48L-32 43L-41 48L-40 38L-48 31L-37 29Z', '#ffcc4b', 2);
  paint(c, head, fur, 9, '#fff9eb');
  paint(c, head, fur, 3);
  paint(
    c,
    'M-63 -8Q-61 -49 -31 -45C-10 -43 -16 -28 0 -28C17 -28 9 -43 31 -45Q61 -49 63 -8C78 35 -78 35 -63 -8Z',
    cream,
  );
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    oval(c, 43, -1, 11, 6, '#ffad8b');
    if (happy) paint(c, 'M21 -13Q30 -28 39 -13', '', 4.8);
    else {
      if (pointing) c.translate(s * 6, -2);
      oval(c, 30, -16, 8, 10, ink);
      oval(c, 28, -20, 3, 3, '#fff');
      oval(c, 33, -12, 1.5, 1.5, '#ffcf99');
    }
    paint(c, 'M24 -33Q29 -37 35 -34', '', 2.8, '#9a5232');
    paint(c, 'M52 3L74 -1M51 9L69 13', '', 2.1);
    c.restore();
  }
  if (happy) paint(c, 'M-13 4Q0 30 13 4Z', '#ee746c', 2.8);
  paint(c, 'M-17 1Q-9 10 0 1Q9 10 17 1', '', 3);
  paint(c, 'M-10 -10C-7 -15 8 -15 10 -10C11 -4 0 1 0 1Q-12 -4 -10 -10Z', ink, 1.5);
  oval(c, -3, -10, 3.4, 1.5, '#b87b64');
  paint(c, 'M-47 33C-82 47 -53 82 -25 59Q-15 42 -38 43', fur, 3);
  paint(c, 'M-37 62l-3 -6M-31 59l-3 -5', '', 2);
  c.translate(49, 41);
  if (pointing && typeof armPose === 'number') {
    c.rotate(armPose);
    const arm =
      'M0 -13Q25 -17 52 -17Q55 -36 72 -22L109 -23Q137 -14 112 -2L93 0Q100 17 83 20Q62 28 50 15L0 14Q-13 2 0 -13Z';
    paint(c, arm, '#ce8143', 9, '#fff9eb');
    paint(c, arm, shading(c, -26, 20, '#ffb468', '#b35c35'), 3);
    paint(c, 'M94 0L81 0M91 11L81 10', '', 2.4);
  } else {
    const target =
      typeof armPose === 'number'
        ? { x: 81 * Math.cos(armPose), y: 81 * Math.sin(armPose), tilt: armPose + Math.PI / 2 }
        : armPose;
    c.save();
    c.rotate(Math.atan2(target.y, target.x));
    c.scale(Math.hypot(target.x, target.y) / 80, 1);
    const arm = 'M0 -14Q35 -19 81 -16L81 15Q44 20 0 14Q-14 0 0 -14Z';
    paint(c, arm, '#be683c', 9, '#fff9eb');
    paint(c, arm, shading(c, -18, 18, '#fcaf65', '#af512f'), 3);
    c.restore();
    paw(c, target.x, target.y, 32, target.tilt);
  }
  c.restore();
  if (happy) {
    c.save();
    c.translate(x, y);
    c.globalAlpha *= heart;
    c.scale(Math.abs(scale), Math.abs(scale));
    paint(c, 'M-9 -86C-65 -125 -22 -150 0 -127C23 -150 61 -121 8 -86Q0 -80 -9 -86Z', '#f4757e', 5, '#fff');
    oval(c, -17, -124, 5, 3, '#ffd4c7');
    c.restore();
  }
}

/** Figuras da lagoa. O peixe olha para o centro da cena. */
export function treasure(c: Brush, fish: boolean, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size / 100, size / 100);
  c.lineCap = c.lineJoin = 'round';
  if (fish) {
    const tail = 'M-37 -4C-117 -103 -94 -23 -83 0C-105 56 -84 72 -37 13Z';
    const fin = 'M-31 -39C-27 -81 18 -94 31 -41Z';
    const body = 'M-67 0C-37 -86 88 -65 88 0C88 70 -39 83 -67 0Z';
    for (const shape of [tail, fin, body]) paint(c, shape, '#ffa24c', 13, 'white');
    for (const shape of [tail, fin, body])
      paint(c, shape, shading(c, -47, 55, '#ffcf53', '#f46847'), 5, '#663332');
    paint(c, 'M-19 -46Q-45 0 -18 46L5 50Q-17 0 8 -50Z', '#fff8d2');
    paint(c, 'M21 6C-12 -6 -18 37 2 31Q15 29 21 6Z', '#ffba56', 4, '#9c4635');
    oval(c, 47, -10, 11, 14, ink);
    oval(c, 50, -15, 4, 5, '#fff');
    oval(c, 41, 12, 10, 6, '#ff8b7e');
    paint(c, 'M59 9Q66 19 77 9', '', 4);
    paint(c, 'M16 -34Q23 -36 29 -33', '', 6, '#fff3c1');
  } else {
    const star =
      'M-18 -57Q0 -123 18 -57Q23 -34 43 -33Q130 -39 61 11Q44 23 54 48Q82 118 15 68Q0 56 -15 68Q-82 118 -54 48Q-44 23 -61 11Q-130 -39 -43 -33Q-23 -34 -18 -57Z';
    paint(c, star, '#ffc550', 14, 'white');
    paint(c, star, shading(c, -60, 80, '#ffe86d', '#ff8f46'), 5, '#7a4224');
    for (const dir of [-1, 1]) {
      oval(c, dir * 22, 3, 7, 10, ink);
      oval(c, dir * 22 - 2, -1, 2.6, 3, '#fff');
      oval(c, dir * 35, 17, 9, 5, '#ff9670');
      oval(c, dir * 45, -15, 5, 5, '#fff6bc');
      oval(c, dir * 37, 48, 4, 4, '#fff6bc');
    }
    oval(c, 0, -46, 6, 6, '#fff6bc');
    paint(c, 'M-11 14Q0 30 11 14', '', 4);
  }
  c.restore();
}
