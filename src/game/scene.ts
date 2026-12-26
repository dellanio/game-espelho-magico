import { gallery } from './gallery';
import type { Frame, Round } from './round';
import type { Hand } from '../core/types';
import { Imitate, instructions, pawPlacement } from './imitate';
import { Look } from './look';
import { otter, paw, pawPose, pose, guide, ease, treasure, heartOpacity } from './otter';
import { BubbleGame, POP_MS, type Bubble } from './bubbles';
import { bubbleRipples } from './magic';

/** A mão de demonstração usa as proporções da mão de teste, com o indicador no ponteiro. */
let handPath: Path2D;
const demoHand = () =>
  (handPath ??= new Path2D(
    'M .05 2 Q .04 1.8 -.23 1.58 L -.61 .98 C -.74 .72 -.48 .67 -.37 .86 L -.11 1.12 ' +
      'L -.11 .02 C -.11 -.16 .1 -.16 .11 .01 L .17 .79 L .23 -.07 C .25 -.25 .46 -.24 .46 -.06 ' +
      'L .47 .79 L .54 .08 C .55 -.1 .76 -.08 .75 .11 L .71 .9 L .85 .44 ' +
      'C .89 .28 1.08 .34 1.04 .51 L .89 1.47 Q .86 1.68 .67 1.99 Q .34 2.12 .05 2Z',
  ));

export function drawHand(ctx: CanvasRenderingContext2D, hand: Hand) {
  const { x, y } = hand.points[8];
  drawPointer(ctx, x, y, hand.size);
}

export function drawPointer(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.fillStyle = '#ffe1ac';
  ctx.strokeStyle = '#18546a';
  ctx.lineWidth = 0.09;
  ctx.stroke(demoHand());
  ctx.fill(demoHand());
  ctx.strokeStyle = '#fff9e9';
  ctx.lineWidth = 0.055;
  ctx.stroke(demoHand());
  ctx.restore();
}

function drawBubble(ctx: CanvasRenderingContext2D, game: BubbleGame, now: number, reduced: boolean) {
  soap(ctx, game.bubble, game.burstAge(now), reduced);
}

function drops(ctx: CanvasRenderingContext2D, bubble: Bubble, age: number, reduced: boolean) {
  const { alpha, distance, size } = bubbleRipples(age, reduced);
  if (!alpha) return;
  ctx.save();
  ctx.translate(bubble.x, bubble.y);
  ctx.scale(bubble.radius, bubble.radius);
  ctx.globalAlpha *= alpha;
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4 + 0.14);
    ctx.translate(0, -distance);
    ctx.scale(size, size);
    ctx.beginPath();
    if (i % 3 === 0) {
      ctx.moveTo(0, -0.175);
      ctx.quadraticCurveTo(0, -0.025, 0.13, 0);
      ctx.quadraticCurveTo(0, 0.025, 0, 0.175);
      ctx.quadraticCurveTo(0, 0.025, -0.13, 0);
      ctx.quadraticCurveTo(0, -0.025, 0, -0.175);
      ctx.fillStyle = '#ffcf63';
    } else {
      ctx.ellipse(0, 0, 0.064, 0.097, 0, 0, 2 * Math.PI);
      ctx.fillStyle = i % 2 ? '#8de9f7' : '#e6bbff';
    }
    ctx.closePath();
    ctx.lineWidth = 0.052;
    ctx.strokeStyle = '#334b73';
    ctx.stroke();
    ctx.lineWidth = 0.029;
    ctx.strokeStyle = '#fffef0';
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function soap(ctx: CanvasRenderingContext2D, bubble: Bubble, age?: number, reduced = false) {
  const { x, y, radius } = bubble;
  const t = age === undefined ? 0 : Math.min(1, Math.max(0, age / POP_MS));
  if (age !== undefined) drops(ctx, bubble, age, reduced);
  if (t === 1) return;
  // O contorno abre em arcos. Com movimento reduzido, só varia a opacidade.
  const gap = reduced ? 0 : t * 0.77;
  const scale = radius * (reduced ? 1 : 1 + 0.13 * t * (2 - t));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha *= 1 - t;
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

export function draw(round: Round, frame: Frame) {
  const { ctx } = frame;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  round.render(frame);
  ctx.canvas.dataset.phase = round.game.phase;
  if (round.game.cue) ctx.canvas.dataset.cue = round.game.cue;
}

export function drawLook(game: Look, { ctx, now, reduced, pointer }: Frame) {
  const { x, y, radius } = game.target;
  const dir = game.cue === 'left' ? -1 : 1;
  const scale = Math.min(innerWidth / 700, innerHeight / 460);
  const cx = innerWidth / 2,
    cy = innerHeight * 0.58;
  const angle = Math.atan2(y - cy - 41 * scale, Math.abs(x - cx) - 49 * scale);
  const age = now - game.since;
  const t = reduced || game.phase !== 'pointing' ? 1 : ease(age / 650);
  otter(ctx, cx, cy, dir * scale, 0.46 + (angle - 0.46) * t, game.phase === 'happy', true, heartOpacity(age));
  if (game.phase !== 'pointing') {
    ctx.save();
    if (game.phase === 'visible') ctx.globalAlpha = 0.35 + 0.65 * ease(age / 320);
    if (game.phase === 'happy') ctx.globalAlpha = 1 - ease(age / 550);
    treasure(ctx, game.cue === 'left', x, y, radius);
    ctx.restore();
  }

  if (pointer) drawHand(ctx, pointer);
}
export function drawImitate(game: Imitate, { ctx, now, reduced, pointer, paws }: Frame) {
  const scale = Math.min(innerHeight / 470, innerWidth / 330);
  const x = Math.max(85 * scale, innerWidth * 0.23);
  // O coração e a seta circular alcançam 142 unidades acima do centro.
  const controls = Math.max(72, Math.min(112, Math.min(innerWidth, innerHeight) * 0.125));
  const preferred = innerHeight * (innerHeight > innerWidth * 1.25 ? 0.37 : 0.52);
  const y = Math.max(preferred, controls + 144 * scale);
  const happy = game.phase === 'happy';
  const target = pawPose(game.cue, pose(game, now, reduced));
  otter(ctx, x, y, scale, target, happy, false, heartOpacity(now - game.since));
  if (!happy) guide(ctx, game.cue, x, y, scale);
  if (ctx.canvas.dataset.cue !== game.cue) {
    ctx.canvas.setAttribute('aria-label', 'Imitar. ' + instructions[game.cue]);
  }
  if (pointer) drawHand(ctx, pointer);
  for (const hand of paws) {
    const placement = pawPlacement(hand, Math.min(innerWidth, innerHeight), reduced);
    if (placement) paw(ctx, placement.x, placement.y, placement.radius, placement.tilt);
  }
}
export function drawBubbles(game: BubbleGame, { ctx, now, reduced, pointer }: Frame) {
  if (pointer) drawHand(ctx, pointer);
  drawBubble(ctx, game, now, reduced);
}

export function illustration(mode: string) {
  const tile = document.createElement('canvas');
  tile.width = 320;
  tile.height = 232;
  const c = tile.getContext('2d')!;
  if (gallery[mode]) gallery[mode].card(c);
  else if (mode === 'bye') {
    otter(c, 147, 131, 0.96, -1.08, true);
  } else if (mode === 'olhar') {
    treasure(c, true, 111, 94, 113);
    treasure(c, false, 235, 159, 76);
  } else if (mode === 'imitar') {
    otter(c, 141, 110, 1.16, -1.12, false);
  } else {
    for (const [x, y, radius] of [
      [138, 138, 78],
      [218, 53, 40],
      [72, 54, 22],
    ]) {
      c.fillStyle = '#67d4e5';
      c.beginPath();
      c.arc(x, y, radius, 0, Math.PI * 2);
      c.fill();
      soap(c, { x, y, radius });
    }
  }
  return tile.toDataURL();
}
