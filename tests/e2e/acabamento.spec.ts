import { test, expect } from '@playwright/test';
for (const [width, height] of [
  [375, 667],
  [568, 320],
  [768, 1024],
  [1280, 720],
  [1920, 1080],
]) {
  test('opções e pausa inteiras em ' + width + '×' + height, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    for (const target of ['.choices', '#start', '#quick-demo'])
      await expect(page.locator(target)).toBeInViewport({ ratio: 1, timeout: 1000 });
    await page.locator('#quick-demo').click();
    await page.getByRole('radio', { name: 'Encaixe' }).check();
    await page.locator('#start').click();
    await page.locator('#pause').click();
    await expect(page.locator('#finish')).toBeInViewport({ ratio: 1 });
    const a = await page.locator('#change').boundingBox(),
      b = await page.locator('#finish').boundingBox();
    expect(a!.y + a!.height <= b!.y || a!.x + a!.width <= b!.x).toBe(true);
  });
}
for (const reduced of [false, true])
  for (const muted of [false, true]) {
    test('três modos, redução ' + reduced + ', silêncio ' + muted, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
      await page.goto('/?simulado');
      if (muted) await page.locator('#sound').click();
      const requests: string[] = [];
      page.on('request', (r) => requests.push(r.resourceType()));
      for (const mode of ['bolhas', 'imitar', 'encaixe']) {
        await page.locator('input[value=' + mode + ']').check();
        await page.locator('#start').click();
        const canvas = page.locator('canvas');
        if (mode === 'bolhas') await page.mouse.move(640, 396);
        if (mode === 'imitar') {
          await page.mouse.move(800, 470);
          await page.mouse.move(800, 330, { steps: 6 });
        }
        if (mode === 'encaixe') {
          await page.mouse.move(366, 504);
          await page.mouse.down();
          await page.mouse.move(640, 245, { steps: 5 });
          await page.mouse.up();
        }
        await expect(canvas).toHaveAttribute('data-phase', mode === 'bolhas' ? 'popping' : mode === 'encaixe' ? 'placed' : 'happy');
        await page.locator('#stop').click();
        await expect(page.locator('#farewell')).toBeVisible();
        await expect(page.locator('#sound')).toHaveAccessibleName(muted ? 'Ativar som' : 'Silenciar');
        await page.locator('#action').click();
        await expect(page.locator('#start')).toBeFocused();
      }
      expect(requests).toEqual([]);
    });
  }
