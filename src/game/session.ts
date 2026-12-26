/** Dois relógios em memória. O ritmo nunca altera a duração da sessão. */
export class Session {
  private start?: number;
  private active = 0;
  private drawn = 0;
  private rate = 1;
  private minutes = 0;
  private limit = Infinity;

  configure(minutes: number) {
    if (this.minutes === minutes) return;
    this.minutes = minutes;
    this.limit = minutes ? Math.max(minutes * 60000, this.active + 15000) : Infinity;
  }

  resume(now: number, slow: boolean) {
    this.start = now;
    this.rate = slow ? 0.65 : 1;
  }

  private delta(now: number) {
    return this.start === undefined ? 0 : Math.max(0, now - this.start);
  }

  pause(now: number) {
    this.drawn = this.motion(now);
    this.active += this.delta(now);
    this.start = undefined;
  }

  motion(now: number) {
    return this.drawn + this.delta(now) * this.rate;
  }

  remaining(now: number) {
    return Math.max(0, this.limit - this.active - this.delta(now));
  }

  warning(now: number) {
    const remaining = this.remaining(now);
    return remaining > 0 && remaining <= 15000;
  }

  extend() {
    this.limit += 120000;
  }
}
