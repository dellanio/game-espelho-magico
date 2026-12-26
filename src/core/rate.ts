const WINDOW_MS = 2000;

/** Eventos por segundo numa janela móvel. */
export class Rate {
  private times: number[] = [];

  tick(now: number): void {
    this.times.push(now);
    this.trim(now);
  }

  read(now: number): number {
    this.trim(now);
    return this.times.length / (WINDOW_MS / 1000);
  }

  private trim(now: number): void {
    while (this.times.length && now - this.times[0]! > WINDOW_MS) this.times.shift();
  }
}
