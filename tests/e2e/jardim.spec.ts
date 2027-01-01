import { expect, test, type Page } from '@playwright/test';

const glass = (page: Page) => page.locator('#mirror canvas');
const pixels = (page: Page) => glass(page).evaluate((c) => (c as HTMLCanvasElement).toDataURL());
test('a seleção anima cada brincadeira dentro do espelho sem abrir câmera, áudio ou rastreio', async ({
  page,
}) => {
  const requests: string[] = [];
  page.on('request', (req) => requests.push(req.url()));
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => {
      document.body.dataset.capture = 'yes';
      throw Error();
    };
    window.AudioContext = class {
      constructor() {
        document.body.dataset.audio = 'yes';
      }
    } as unknown as typeof AudioContext;
  });
  await page.goto('/');
  const radio = page.getByRole('radio', { name: 'Bolhas' });
  await radio.check();
  await radio.focus();
  for (const value of ['bolhas', 'imitar', 'encaixe']) {
    if (value !== 'bolhas') await page.keyboard.press('ArrowRight');
    await expect(glass(page)).toHaveAttribute('data-preview', value, { timeout: 1500 });
    const old = await pixels(page);
    await page.waitForTimeout(950);
    expect((await pixels(page)) !== old).toBe(true);
  }
  await page.getByRole('button', { name: 'Pausar prévia' }).click();
  const first = await pixels(page);
  await page.waitForTimeout(320);
  expect((await pixels(page)) === first).toBe(true);
  await page.getByRole('button', { name: 'Retomar prévia' }).click();
  await page.waitForTimeout(420);
  expect((await pixels(page)) !== first).toBe(true);
  expect(requests.some((path) => /worker-|mediapipe/.test(path))).toBe(false);
  expect(await page.locator('body').evaluate((b) => b.dataset.capture || b.dataset.audio)).toBeUndefined();
});
test('redução do sistema mantém o espelho parado, inclusive após tocar e voltar', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?simulado');
  await page.getByRole('radio', { name: 'Imitar' }).check();
  await expect(glass(page)).toHaveAttribute('data-preview', 'imitar');
  const image = await pixels(page);
  await page.waitForTimeout(800);
  expect((await pixels(page)) === image).toBe(true);
  await expect(
    page.locator('#home').evaluate((h) => h.getAnimations({ subtree: true }).length),
  ).resolves.toBe(0);
  await page.locator('#start').click();
  await expect(glass(page)).toHaveCount(0);
  await expect(page.locator('#preview-toggle')).toHaveCount(0);
  await page.mouse.move(700, 470);
  await page.mouse.move(700, 300, { steps: 5 });
  await expect(page.locator('canvas')).toHaveAttribute('data-phase', 'happy');
  await page.locator('#stop').click();
  await page.locator('#action').click();
  await expect(glass(page)).toHaveAttribute('data-preview', 'imitar');
});
test.describe('tela pequena', () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 667 } });
  test('espelho e botões visíveis com toque e movimento reduzido pelo painel', async ({ page }) => {
    await page.goto('/?simulado');
    await page.getByRole('radio', { name: 'Encaixe' }).tap();
    await expect(glass(page)).toHaveAttribute('data-preview', 'encaixe');
    await expect(page.locator('#mirror')).toBeInViewport({ ratio: 1 });
    await page.locator('#settings').tap();
    await page.locator('#reduce').check();
    await page.locator('.done').tap();
    await expect(page.locator('#preview-toggle')).toBeHidden();
    const still = await pixels(page);
    await page.waitForTimeout(950);
    expect((await pixels(page)) === still).toBe(true);
  });
});

for (const reduced of [false, true]) {
  test('gotas na partida com redução de movimento ' + reduced, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
    const start = new Date('2026-01-01T12:00:00Z');
    await page.clock.install({ time: start });
    await page.goto('/?simulado');
    await page.locator('input[value=bolhas]').check();
    await page.clock.pauseAt(new Date(start.getTime() + 10000));
    await page.locator('#start').click();
    // Faixa à esquerda da bolha e fora do alcance da mão e do aro em expansão.
    const drops = () =>
      page.locator('.scene canvas').evaluate((node) => {
        const c = (node as HTMLCanvasElement).getContext('2d')!;
        return c.getImageData(496, 350, 44, 65).data.some((v, i) => i % 4 === 3 && v > 0);
      });
    await page.clock.runFor(64);
    expect(await drops()).toBe(false);
    await page.mouse.move(640, 396);
    await page.clock.runFor(208);
    await expect(page.locator('.scene canvas')).toHaveAttribute('data-phase', 'popping');
    expect(await drops()).toBe(!reduced);
    await page.clock.runFor(384);
    expect(await drops()).toBe(false);
  });
}

for (const [width, height] of [
  [320, 568],
  [568, 320],
]) {
  test('entrada sem cortes nem sobreposição em ' + width + '×' + height, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    for (const device of ['câmera', 'toque']) {
      if (device === 'toque') await page.locator('#quick-demo').click();
      for (const sel of ['#quick-demo', '#mirror', '#start', '.choices', '#preview-toggle']) {
        await expect(page.locator(sel)).toBeInViewport({ ratio: 1, timeout: 1000 });
      }
      const overlaps = await page.evaluate(() => {
        const elements = Array.from(
          document.querySelectorAll(
            '#title,#mirror,.choices label,#start,.privacy,#quick-demo,#sound,#settings',
          ),
        );
        const strip = document.querySelector('.choices')!.getBoundingClientRect();
        const boxes = elements
          .filter((node) => {
            const b = node.getBoundingClientRect();
            return !node.matches('.choices label') || (b.right > strip.left && b.left < strip.right);
          })
          .map((node) => node.getBoundingClientRect());
        return boxes.some((a, i) =>
          boxes
            .slice(i + 1)
            .some((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom),
        );
      });
      expect(overlaps).toBe(false);
    }
  });
}
