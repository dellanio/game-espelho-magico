import { expect, test } from '@playwright/test';

test('Olhar junto sem som, com poses estáticas e mão opcional', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?simulado');
  await page.getByRole('radio', { name: 'Olhar junto' }).check();
  await page.locator('#sound').click();
  await page.locator('#start').click();
  const c = page.locator('canvas');
  await expect(c).toHaveAttribute('data-cue', 'left');
  await expect(c).toHaveAttribute('data-phase', 'visible');
  await page.mouse.move(1050, 290);
  await expect(c).toHaveAttribute('data-phase', 'visible');
  await page.mouse.move(230, 290);
  await expect(c).toHaveAttribute('data-phase', 'happy');
  await page.locator('#advance').click();
  await expect(c).toHaveAttribute('data-cue', 'right');
  await page.locator('#repeat').click();
  await page.locator('#pause').click();
  await page.waitForTimeout(1800);
  await page.locator('#action').click();
  await expect(c).toHaveAttribute('data-phase', 'pointing');
  await expect(c).toHaveAttribute('data-phase', 'visible');
  await page.mouse.move(1050, 290);
  await expect(c).toHaveAttribute('data-phase', 'happy');
  await expect(page.getByLabel('Ativar som')).toBeVisible();
});
