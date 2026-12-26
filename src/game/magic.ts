import { ease } from './otter';

/** Todas as distâncias são relativas ao raio da bolha. */
export function bubbleRipples(age: number, reduced: boolean) {
  const t = Math.max(0, Math.min(1, age / 490));
  return {
    alpha: reduced ? 0 : ease(t * 4) * (1 - ease((t - 0.36) / 0.64)),
    distance: 0.92 + 0.69 * (1 - (1 - t) ** 3),
    size: 1 - 0.75 * t * t,
  };
}

export function previewFrame(elapsed: number, still: boolean) {
  const t = still ? 1480 : elapsed % 5600;
  const swing = (start: number, duration: number) => ease((t - start) / duration);
  const reach = swing(500, 1300) - swing(2180, 1170);
  return {
    reach,
    burst: t >= 1800 ? t - 1800 : undefined,
    next: swing(3010, 780),
    paw: 0.42 - 1.54 * (swing(180, 1080) - swing(3700, 1250)) + 0.85 * (swing(1580, 720) - swing(2300, 740)),
    point: 0.36 - 1.37 * (swing(150, 800) - swing(3830, 1020)),
    star: swing(950, 490) - swing(3400, 480),
    drift: still ? 0 : Math.sin((t / 5600) * Math.PI * 2),
  };
}
