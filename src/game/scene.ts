import type { Hand } from '../core/types';
import { Imitate } from './imitate';
import { Look } from './look';
import { otter, pose, ease, treasure, heartOpacity } from './otter';
import { BubbleGame } from './bubbles';

/** A mão de demonstração usa as proporções da mão de teste, com o indicador no ponteiro. */
const demoHand = new Path2D(
  'M .05 2 Q .04 1.8 -.23 1.58 L -.61 .98 C -.74 .72 -.48 .67 -.37 .86 L -.11 1.12 ' +
    'L -.11 .02 C -.11 -.16 .1 -.16 .11 .01 L .17 .79 L .23 -.07 C .25 -.25 .46 -.24 .46 -.06 ' +
    'L .47 .79 L .54 .08 C .55 -.1 .76 -.08 .75 .11 L .71 .9 L .85 .44 ' +
    'C .89 .28 1.08 .34 1.04 .51 L .89 1.47 Q .86 1.68 .67 1.99 Q .34 2.12 .05 2Z',
);

function drawHand(ctx: CanvasRenderingContext2D, hand: Hand) {
  ctx.save();
  ctx.translate(hand.points[8].x, hand.points[8].y);
  ctx.scale(hand.size, hand.size);
  ctx.fillStyle = '#ffe1ac';
  ctx.strokeStyle = '#18546a';
  ctx.lineWidth = 0.09;
  ctx.stroke(demoHand);
  ctx.fill(demoHand);
  ctx.strokeStyle = '#fff9e9';
  ctx.lineWidth = 0.055;
  ctx.stroke(demoHand);
  ctx.restore();
}

function drawBubble(ctx: CanvasRenderingContext2D, game: BubbleGame, now: number, reduced: boolean) {
  const { x, y, radius } = game.bubble;
  const t = game.progress(now);
  // O contorno abre em arcos. Com movimento reduzido, só varia a opacidade.
  const gap = reduced ? 0 : t * 0.77;
  const scale = radius * (reduced ? 1 : 1 + 0.13 * t * (2 - t));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = 1 - t;
  ctx.lineCap = 'round';

  const film = ctx.createRadialGradient(-0.15, -0.22, 0.15, 0, 0, 1);
  film.addColorStop(0, '#e7fffe32');
  film.addColorStop(0.54, '#80e5ff48');
  film.addColorStop(0.79, '#fcddff67');
  film.addColorStop(0.95, '#7ae7ecd9');
  film.addColorStop(1, '#ffffff');
  ctx.fillStyle = film;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, 2 * Math.PI);
  ctx.fill();

  function arc(r: number, from: number, to: number, width: number, color: string | CanvasGradient) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, r, from, to);
    ctx.stroke();
  }
  const pearl = ctx.createConicGradient(0, 0, 0);
  ['#f9faff', '#ffb6d0', '#fff3b7', '#88edee', '#a4daff', '#fff', '#ffcee9', '#b9faff', '#f9faff'].forEach(
    (color, i) => pearl.addColorStop(i / 8, color),
  );
  const outlines = [
    [1, 0.081, '#154866'],
    [1, 0.041, '#ffffff'],
    [0.924, 0.09, pearl],
  ] as const;
  for (const [r, width, color] of outlines) {
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      arc(r, a + gap, a + Math.PI / 2 - gap, width, color);
    }
  }
  arc(0.747, 3.65, 4.32, 0.115, '#ffffff');
  arc(0.74, 4.57, 4.61, 0.095, '#ffffff');
  arc(0.82, 0.67, 1.18, 0.059, '#fff9e7');
  ctx.restore();
}

export function draw(
  ctx: CanvasRenderingContext2D,
  game: BubbleGame | Imitate | Look,
  now: number,
  reduced: boolean,
  pointer?: Hand,
) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  if (game instanceof Look) {
    const { x, y, radius } = game.target;
    const dir = game.cue === 'left' ? -1 : 1;
    const scale = Math.min(innerWidth / 700, innerHeight / 460);
    const cx = innerWidth / 2,
      cy = innerHeight * 0.58;
    const angle = Math.atan2(y - cy - 41 * scale, Math.abs(x - cx) - 49 * scale);
    const age = now - game.since;
    const t = reduced || game.phase !== 'pointing' ? 1 : ease(age / 650);
    otter(
      ctx,
      cx,
      cy,
      dir * scale,
      0.46 + (angle - 0.46) * t,
      game.phase === 'happy',
      true,
      heartOpacity(age),
    );
    if (game.phase !== 'pointing') {
      ctx.save();
      if (game.phase === 'visible') ctx.globalAlpha = 0.35 + 0.65 * ease(age / 320);
      if (game.phase === 'happy') ctx.globalAlpha = 1 - ease(age / 550);
      treasure(ctx, game.cue === 'left', x, y, radius);
      ctx.restore();
    }
    ctx.canvas.dataset.cue = game.cue;
    if (pointer) drawHand(ctx, pointer);
  } else if (game instanceof Imitate) {
    const scale = Math.min(innerHeight / 470, innerWidth / 330);
    const x = Math.max(85 * scale, innerWidth * 0.23);
    otter(
      ctx,
      x,
      innerHeight * 0.52,
      scale,
      pose(game, now, reduced),
      game.phase === 'happy',
      false,
      heartOpacity(now - game.since),
    );
    ctx.canvas.dataset.cue = game.cue;
    if (pointer) drawHand(ctx, pointer);
  } else {
    if (pointer) drawHand(ctx, pointer);
    if (game.phase !== 'waiting') drawBubble(ctx, game, now, reduced);
  }
  ctx.canvas.dataset.phase = game.phase;
}

export function illustration(mode: string) {
  const tile = document.createElement('canvas');
  tile.width = 320;
  tile.height = 232;
  const c = tile.getContext('2d')!;
  if (mode === 'bye') {
    otter(c, 147, 131, 0.96, -1.08, true);
  } else if (mode === 'olhar') {
    treasure(c, true, 111, 94, 113);
    treasure(c, false, 235, 159, 76);
  } else if (mode === 'imitar') {
    otter(c, 141, 110, 1.16, -1.12, false);
  } else {
    const soap = new BubbleGame({ width: 320, height: 232 });
    for (const [x, y, radius] of [
      [138, 138, 78],
      [218, 53, 40],
      [72, 54, 22],
    ]) {
      c.fillStyle = '#67d4e5';
      c.beginPath();
      c.arc(x, y, radius, 0, Math.PI * 2);
      c.fill();
      soap.bubble = { x, y, radius };
      drawBubble(c, soap, 0, false);
    }
  }
  return tile.toDataURL();
}
