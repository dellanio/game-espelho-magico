import { expect, test } from '@playwright/test';

test('sete brincadeiras seguidas pela pausa em simulação, sem câmera e sem erros', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.name));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('console');
  });
  page.on('response', (r) => {
    if (!r.ok()) errors.push(String(r.status()));
  });
  page.on('requestfailed', () => errors.push('recurso'));
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => {
      document.body.dataset.capture = 'yes';
      throw Error();
    };
  });
  const stamp = Date.parse('2026-12-26T12:00:00Z');
  await page.clock.install({ time: new Date(stamp) });
  await page.goto('/?simulado');
  await page.clock.pauseAt(new Date(stamp + 5000));
  const wait = async (ms: number) => {
    await page.clock.fastForward(ms);
    await page.clock.runFor(64);
  };
  const canvas = page.locator('.scene canvas');
  for (const [mode, result] of [
    ['bolhas', 'popping'],
    ['imitar', 'happy'],
    ['encaixe', 'placed'],
    ['nevoa', 'found'],
    ['cesta', 'delivering'],
    ['sons', 'sounding'],
    ['vez', 'placing'],
  ]) {
    await page.locator('input[value=' + mode + ']').check();
    await page.locator('#start').click();
    await wait(1800);
    if (mode === 'bolhas') await page.mouse.move(640, 396);
    if (mode === 'imitar') {
      await page.mouse.move(800, 460);
      await page.mouse.move(800, 320, { steps: 5 });
    }
    if (mode === 'encaixe') {
      await page.mouse.click(366, 504);
      await page.mouse.click(640, 245);
    }
    if (mode === 'nevoa') {
      await page.mouse.move(450, 404);
      await page.mouse.move(825, 404, { steps: 6 });
    }
    if (mode === 'cesta') {
      await page.mouse.move(640, 395);
      await wait(360);
      await page.mouse.move(305, 518, { steps: 6 });
    }
    if (mode === 'sons') await page.mouse.move(640, 550);
    if (mode === 'vez') await page.mouse.move(230, 432);
    await wait(50);
    await expect(canvas).toHaveAttribute('data-phase', result, { timeout: 1500 });
    await page.keyboard.press('Escape');
    await page.locator('#change').click();
    await expect(page.locator('#start')).toBeFocused();
  }
  expect(await page.locator('body').getAttribute('data-capture')).toBeNull();
  expect(errors).toEqual([]);
});
