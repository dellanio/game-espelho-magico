import { CONFIG } from './config';

/**
 * Tela e reconhecimento das mãos disputam a mesma placa de vídeo. Num painel de 165 Hz sem limite,
 * as mãos caem para menos de 5 atualizações por segundo. Aqui a tela cede: só reduz, nunca volta a
 * subir, para não ficar oscilando.
 */
export class FramePacer {
  private level = 0;
  private lastDraw = -Infinity;
  private windowStart: number | undefined;
  private latencies: number[] = [];

  shouldDraw(now: number): boolean {
    const interval = 1000 / CONFIG.pacing.levels[this.level]!;
    // A folga evita perder um quadro por arredondamento do relógio.
    if (now - this.lastDraw < interval - 2) return false;
    this.lastDraw = now;
    return true;
  }

  handResult(now: number, latency: number): void {
    const { levels, slowLatency, window } = CONFIG.pacing;
    // Os primeiros resultados saem lentos enquanto o modelo aquece; não dizem nada sobre a máquina.
    this.windowStart ??= now + window;
    if (now < this.windowStart) return;
    this.latencies.push(latency);
    if (now - this.windowStart < window) return;
    const median = this.latencies.sort((a, b) => a - b)[this.latencies.length >> 1]!;
    if (median > slowLatency && this.level < levels.length - 1) this.level++;
    this.windowStart = now;
    this.latencies = [];
  }
}
