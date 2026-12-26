import { test, expect } from '@playwright/test';
import { windows } from '../unit/windows';
test('todos os cartões e novo início em cada janela', async ({ page }) => {
  await page.goto('/?simulado');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('option[value=mist]')).toHaveText('Brisa');
  for (const [width, height] of windows) {
    await page.setViewportSize({ width, height });
    await page.locator('input[value=bolhas]').check();
    const cards = page.locator('.choices input');
    await cards.first().focus();
    for (let i = 0; i < (await cards.count()); i++) {
      if (i) await page.keyboard.press('ArrowRight');
      await expect(cards.nth(i)).toBeChecked();
      await expect(cards.nth(i)).toBeInViewport({ ratio: 1 });
      const visible = await page.locator('.choices label').evaluateAll((nodes) => {
        const box = nodes[0].parentElement!.getBoundingClientRect();
        return nodes
          .map((n) => n.getBoundingClientRect())
          .filter((b) => b.right > box.left + 2 && b.left < box.right - 2)
          .map(
            (b) => b.left >= box.left - 1 && b.right <= box.right + 1 && b.y >= 0 && b.bottom <= innerHeight,
          );
      });
      expect(visible.every(Boolean), width + 'x' + height).toBe(true);
      expect(visible.length).toBeGreaterThanOrEqual(
        Math.min(await cards.count(), Math.min(width, height) >= 720 ? 7 : 2),
      );
    }
    await page.locator('#start').click();
    await page.locator('#stop').click();
    for (const s of ['#action', '#again']) await expect(page.locator(s)).toBeInViewport({ ratio: 1 });
    await page.locator('#again').click();
    await expect(page.locator('body')).toHaveAttribute('data-state', 'playing');
    await page.locator('#stop').click();
    await page.locator('#action').click();
  }
});
