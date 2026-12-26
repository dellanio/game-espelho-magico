import { test, expect, type Page } from '@playwright/test';

const scene = (page: Page) => page.locator('.scene canvas');
const begin = async (page: Page, camera = false) => {
  await page.goto(camera ? '/' : '/?simulado');
  await page.getByRole('radio', { name: 'Imitar' }).check();
  await page.locator('#start').click();
  await expect(scene(page)).toHaveAttribute('data-cue', 'raise');
};
const hasPad = (page: Page, x: number, y: number) =>
  scene(page).evaluate(
    (node, [x, y]) => {
      const data = (node as HTMLCanvasElement).getContext('2d')!.getImageData(x - 17, y - 17, 34, 34).data;
      let brown = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] > 200 && data[i] > 65 && data[i] < 175 && data[i + 1] < 80 && data[i + 2] < 85)
          brown++;
      }
      return brown > 100;
    },
    [x, y],
  );

test('um ciclo completo de cinco gestos funciona sem rede e volta a levantar', async ({ page, context }) => {
  const t = new Date('2026-12-26T12:00:00Z');
  await page.clock.install({ time: t });
  await begin(page);
  await page.clock.pauseAt(new Date(t.getTime() + 10000));
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.resourceType()));
  await context.setOffline(true);
  const circle = Array.from({ length: 25 }, (_, i) => [
    850 + 65 * Math.cos((i * Math.PI) / 12),
    350 + 52 * Math.sin((i * Math.PI) / 12),
  ]);
  for (const [cue, path] of [
    [
      'raise',
      [
        [800, 440],
        [800, 355],
      ],
    ],
    [
      'wave',
      [
        [800, 355],
        [890, 355],
        [820, 355],
      ],
    ],
    [
      'lower',
      [
        [820, 355],
        [820, 450],
      ],
    ],
    [
      'reach',
      [
        [820, 450],
        [940, 450],
      ],
    ],
    ['circle', circle],
  ] as const) {
    await expect(scene(page)).toHaveAttribute('data-cue', cue, { timeout: 1200 });
    await expect(scene(page)).toHaveAttribute('data-phase', 'showing');
    for (const [x, y] of path) await page.mouse.move(x, y);
    await page.clock.runFor(80);
    await expect(scene(page)).toHaveAttribute('data-phase', 'happy', { timeout: 1200 });
    await page.clock.fastForward(2400);
    await page.clock.runFor(60);
  }
  await expect(scene(page)).toHaveAttribute('data-cue', 'raise');
  expect(requests).toEqual([]);
});

test('o adulto pode ocultar a patinha e desfazer a mudança', async ({ page }) => {
  await begin(page);
  await page.mouse.move(865, 340);
  await expect.poll(() => hasPad(page, 865, 340), { timeout: 1300 }).toBe(true);
  await page.locator('#settings').click();
  const paws = page.getByRole('checkbox', { name: 'Patinhas em Imitar' });
  await expect(paws).toBeChecked();
  await paws.uncheck();
  await page.getByText('Cancelar').click();
  await page.locator('#settings').click();
  await expect(paws).toBeChecked();
  await paws.uncheck();
  await page.locator('.done').click();
  await page.locator('#action').click();
  await page.mouse.move(865, 340);
  await page.waitForTimeout(200);
  expect(await hasPad(page, 865, 340)).toBe(false);
  await page.locator('#settings').click();
  await page.locator('#restore').click();
  await expect(paws).toBeChecked();
});

test('o caminho da câmera usa os pontos espelhados de cada palma e remove a pata ao perder a mão', async ({
  page,
}) => {
  // Somente neste teste, fornecemos pontos determinísticos no lugar da saída do worker.
  await page.addInitScript(() => {
    class Points {
      onmessage?: (event: MessageEvent) => void;
      postMessage(message: { type: string; bitmap?: ImageBitmap; time: number }) {
        message.bitmap?.close();
        const centers = document.body.dataset.testHands === 'none' ? [] : [0.24, 0.42];
        const hands = centers.map((x, j) => ({
          side: j ? 'left' : 'right',
          landmarks: Array.from({ length: 21 }, (_, i) => ({ x, y: i === 0 ? 0.58 : 0.48, z: 0 })),
        }));
        const data =
          message.type === 'init' ? { type: 'ready' } : { type: 'result', hands, time: message.time };
        queueMicrotask(() => this.onmessage?.(new MessageEvent('message', { data })));
      }
      terminate() {}
    }
    window.Worker = Points as unknown as typeof Worker;
  });
  await begin(page, true);
  const [x1, x2] = await page.locator('video').evaluate((node) => {
    const v = node as HTMLVideoElement;
    const width = v.videoWidth * Math.max(innerWidth / v.videoWidth, innerHeight / v.videoHeight);
    return [Math.round(640 + width * 0.26), Math.round(640 + width * 0.08)];
  });
  for (const x of [x1, x2]) await expect.poll(() => hasPad(page, x, 360), { timeout: 1500 }).toBe(true);
  await page.evaluate(() => (document.body.dataset.testHands = 'none'));
  for (const x of [x1, x2]) await expect.poll(() => hasPad(page, x, 360), { timeout: 1500 }).toBe(false);
  await page.locator('#pause').click();
  await expect(page.locator('video')).toHaveJSProperty('srcObject', null);
});

test('o coração fica abaixo dos controles em retrato curto', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await begin(page);
  await page.mouse.move(222, 314);
  await page.mouse.move(222, 256);
  await expect(scene(page)).toHaveAttribute('data-phase', 'happy');
  await page.waitForTimeout(340);
  const button = (await page.locator('#stop').boundingBox())!;
  const firstRed = await scene(page).evaluate((node) => {
    const c = (node as HTMLCanvasElement).getContext('2d')!;
    const data = c.getImageData(0, 0, 145, 180).data;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] > 220 && data[i + 1] < 140 && data[i + 2] > 100 && data[i + 3] > 200)
        return Math.floor(i / (4 * 145));
    }
    return -1;
  });
  expect(firstRed).toBeGreaterThan(button.y + button.height);
});
