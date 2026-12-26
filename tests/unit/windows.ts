export const windows = [
  [1920, 1080],
  [1440, 900],
  [1280, 720],
  [812, 375],
  [768, 1024],
  [568, 320],
  [375, 812],
  [375, 667],
  [320, 568],
  [320, 480],
];
export function screen(width: number, height: number) {
  const m = Math.min(width, height),
    gap = Math.max(14, Math.min(36, m * 0.032)),
    b = Math.max(48, Math.min(66, m * 0.078));
  const right = width - gap - b * 2 - Math.max(8, Math.min(m * 0.016, 20));
  return {
    width,
    height,
    blocked: [
      { left: gap, top: gap, right: width - right, bottom: gap + b },
      { left: right, top: gap, right: width - gap, bottom: gap + b },
      { left: gap, top: height - gap - 56, right: gap + 116, bottom: height - gap },
      { left: right, top: height - gap - b, right: width - gap, bottom: height - gap },
      {
        left: width / 2 - 60,
        right: width / 2 + 60,
        top: width <= 480 ? gap + b + 5 : gap,
        bottom: (width <= 480 ? gap + b + 5 : gap) + 40,
      },
    ],
  };
}
