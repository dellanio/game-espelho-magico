import { gallery } from './gallery';
import { previewFrame } from './magic';
import { ease, otter, treasure } from './otter';
import { drawPointer, soap } from './scene';

type Brush = CanvasRenderingContext2D;

/** A lente tem 400 x 430 unidades, independentes da resolução do vídeo. */
function reflection(ctx: Brush, mode: string, elapsed: number, still: boolean) {
  ctx.clearRect(0, 0, 400, 430);
  if (gallery[mode]) {
    ctx.save();
    const t = (elapsed % 5600) / 5600;
    if (!still) ctx.globalAlpha = ease(Math.min(t, 1 - t) / 0.08);
    gallery[mode].preview(ctx, t, still);
    ctx.restore();
    return;
  }
  const pose = previewFrame(elapsed, still);
  const float = pose.drift;
  if (mode === 'imitar') {
    otter(ctx, 164, 203, 1.36, pose.paw, false);
  } else if (mode === 'olhar') {
    otter(ctx, 142, 259, 1.04, pose.point, false, true);
    ctx.save();
    ctx.globalAlpha = pose.star;
    treasure(ctx, false, 290, 105 + float * 4, 65);
    ctx.restore();
  } else {
    const bubbles = [
      [93, 120, 31],
      [297, 96, 39],
      [318, 253, 24],
      [102, 295, 15],
    ];
    for (const [i, [x, y, radius]] of bubbles.entries()) {
      soap(ctx, { x, y: y + float * (i % 2 ? -7 : 6), radius });
    }
    ctx.save();
    if (pose.burst !== undefined && pose.next > 0) ctx.globalAlpha = pose.next;
    const center = { x: 189, y: 179 + float * 3, radius: 78 };
    if (pose.burst === undefined || pose.next > 0) {
      ctx.fillStyle = '#5ec5ec60';
      ctx.beginPath();
      ctx.arc(center.x, center.y, center.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    soap(ctx, center, pose.next > 0 ? undefined : pose.burst);
    ctx.restore();
    ctx.save();
    ctx.translate(223 - 19 * pose.reach, 285 - 43 * pose.reach);
    ctx.rotate(-0.18);
    drawPointer(ctx, 0, 0, 56);
    ctx.restore();
  }
}

/** Só a entrada cria uma demonstração. Não há leitura de vídeo, contatos ou sons. */
export class Mirror {
  private lens = document.createElement('canvas');
  private ctx = this.lens.getContext('2d')!;
  private elapsed = 0;
  private last = 0;
  private frame = 0;
  private paused = false;
  private slow = false;
  private mode = '';
  private visible = false;

  constructor(
    private root: HTMLElement,
    private toggle: HTMLButtonElement,
  ) {
    this.lens.setAttribute('aria-hidden', 'true');
    // Adaptar o desenho ao tamanho do vidro evita serrilhado nas bolhas pequenas.
    new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!this.visible || !width || !height) return;
      const ratio = Math.max(1.5, Math.min(2, devicePixelRatio));
      this.lens.width = Math.round(width * ratio);
      this.lens.height = Math.round(height * ratio);
      this.ctx.scale(this.lens.width / 400, this.lens.height / 430);
      this.sync();
    }).observe(this.lens);
    toggle.onclick = () => {
      this.paused = !this.paused;
      this.sync();
    };
    document.addEventListener('visibilitychange', () => this.sync());
  }

  select(value: string) {
    this.mode = value;
    this.lens.dataset.preview = value;
    this.elapsed = this.paused ? 1480 : 0;
    this.sync();
  }

  update(home: boolean, blocked: boolean, slow: boolean) {
    this.visible = home;
    this.slow = slow;
    if (home && !this.lens.isConnected) this.root.append(this.lens, this.toggle);
    if (!home) {
      this.lens.remove();
      this.toggle.remove();
    }
    this.root.classList.toggle('blocked', blocked);
    this.sync();
  }

  private sync() {
    cancelAnimationFrame(this.frame);
    if (!this.visible) return;
    const reduced = document.body.classList.contains('reduced');
    const frozen = this.paused || reduced || document.hidden || this.root.classList.contains('blocked');
    this.root.dataset.still = String(frozen);
    this.toggle.hidden = reduced;
    this.toggle.title = this.paused ? 'Retomar prévia' : 'Pausar prévia';
    this.toggle.setAttribute('aria-label', this.toggle.title);
    this.toggle.querySelector('use')!.setAttribute('href', this.paused ? '#play' : '#pause-symbol');
    reflection(this.ctx, this.mode, this.elapsed, reduced);
    if (!frozen) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  private tick = (now: number) => {
    if (now - this.last >= 1000 / 30 - 1) {
      this.elapsed += Math.min(90, now - this.last) * (this.slow ? 0.65 : 1);
      this.last = now;
      reflection(this.ctx, this.mode, this.elapsed, false);
    }
    this.frame = requestAnimationFrame(this.tick);
  };
}
