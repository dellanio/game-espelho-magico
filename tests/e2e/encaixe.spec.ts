import { test, expect } from '@playwright/test';

test('Encaixe permite corrigir o destino, pausar e escolher com dois toques', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?simulado');
  await expect(page.getByRole('radio', { name: 'Olhar junto' })).toHaveCount(0);
  await page.getByRole('radio', { name: 'Encaixe' }).check();
  await page.locator('#sound').click();
  await page.locator('#start').click();
  const c = page.locator('.scene canvas');
  const phase = (name: string) => expect(c).toHaveAttribute('data-phase', name);
  await page.mouse.move(366, 504);
  await phase('ready');
  await page.mouse.down();
  await page.mouse.move(366, 245, { steps: 6 });
  await phase('carrying');
  await page.mouse.up();
  await phase('ready');
  await page.mouse.click(366, 504);
  await phase('selected');
  await page.mouse.click(640, 245);
  await phase('placed');
  // O quadrado turquesa deve continuar visível sob o ponteiro parado.
  const [red, green] = await c.evaluate((node) =>
    Array.from((node as HTMLCanvasElement).getContext('2d')!.getImageData(640, 245, 1, 1).data),
  );
  expect(green).toBeGreaterThan(red);
  await phase('ready');
  await page.locator('#pause').click();
  await page.locator('#action').click();
  await page.mouse.click(366, 504);
  await phase('ready');
  await page.mouse.click(640, 504);
  await phase('selected');
  await page.locator('#repeat').press('Enter');
  await phase('ready');
  await page.locator('#advance').press('Enter');
  await phase('placed');
  await expect(page.getByLabel('Ativar som')).toBeVisible();
});

test('dois toques no celular selecionam a peça e encaixam só no molde igual', async ({ browser }) => {
  const p = await browser.newPage({ hasTouch: true, viewport: { width: 375, height: 667 } });
  try {
    await p.goto('/?simulado');
    await p.getByRole('radio', { name: 'Encaixe' }).tap();
    await p.locator('#start').tap();
    const canvas = p.locator('.scene canvas');
    await p.touchscreen.tap(304, 467);
    await expect(canvas).toHaveAttribute('data-cue', 'circulo');
    await expect(canvas).toHaveAttribute('data-phase', 'selected');
    await p.touchscreen.tap(187, 227);
    await expect(canvas).toHaveAttribute('data-phase', 'selected');
    await p.touchscreen.tap(71, 227);
    await expect(canvas).toHaveAttribute('data-phase', 'placed');
  } finally {
    await p.close();
  }
});
