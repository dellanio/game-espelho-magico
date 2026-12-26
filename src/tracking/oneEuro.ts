import { CONFIG } from '../core/config';

const alpha = (cutoff: number, seconds: number): number => {
  const tau = 1 / (2 * Math.PI * cutoff);
  return 1 / (1 + tau / seconds);
};

/** One Euro Filter (Casiez, Roussel e Vogel, 2012): firme com a mão parada, rápido com a mão em movimento. */
export class OneEuroFilter {
  private value: number | undefined;
  private derivative = 0;
  private time = 0;

  constructor(
    private readonly minCutoff: number = CONFIG.tracking.filter.minCutoff,
    private readonly beta: number = CONFIG.tracking.filter.beta,
    private readonly derivativeCutoff: number = CONFIG.tracking.filter.derivativeCutoff,
  ) {}

  filter(input: number, timeMs: number): number {
    if (this.value === undefined) {
      this.value = input;
      this.time = timeMs;
      return input;
    }
    const seconds = (timeMs - this.time) / 1000;
    if (seconds <= 0) return this.value;
    const speed = (input - this.value) / seconds;
    this.derivative += alpha(this.derivativeCutoff, seconds) * (speed - this.derivative);
    const cutoff = this.minCutoff + this.beta * Math.abs(this.derivative);
    this.value += alpha(cutoff, seconds) * (input - this.value);
    this.time = timeMs;
    return this.value;
  }

  reset(): void {
    this.value = undefined;
    this.derivative = 0;
  }
}
