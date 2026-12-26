import { expect, test } from '@playwright/test';

test('imitar, repetir, passar e voltar a Bolhas sem câmera', async ({ page }) => {
  await page.goto('/?simulado');
  await page.getByRole('radio', { name: 'Imitar' }).check();
  await page.getByText('Jogar', { exact: true }).click();
  const scene = page.locator('canvas');
  await expect(scene).toHaveAttribute('data-cue', 'raise');
  await page.mouse.move(750, 430);
  await page.mouse.move(750, 330, { steps: 8 });
  await expect(scene).toHaveAttribute('data-phase', 'happy');
  await page.getByLabel('Repetir').click();
  await expect(scene).toHaveAttribute('data-phase', 'showing');
  await page.getByLabel('Avançar').click();
  await expect(scene).toHaveAttribute('data-cue', 'wave');
  await page.mouse.move(600, 350);
  await page.mouse.move(710, 350, { steps: 9 });
  await page.mouse.move(610, 350, { steps: 8 });
  await expect(scene).toHaveAttribute('data-phase', 'happy');
  await page.getByLabel('Pausar').click();
  await page.getByText('Trocar de brincadeira').click();
  await page.getByRole('radio', { name: 'Bolhas' }).check();
  await page.getByText('Jogar', { exact: true }).click();
  await expect(scene).toHaveAttribute('data-phase', 'ready');
});

test('dois dedos parados não formam um gesto e a pausa separa dois acenos', async ({ page }) => {
  await page.goto('/?simulado');
  await page.getByRole('radio', { name: 'Imitar' }).check();
  await page.locator('#start').click();
  const scene = page.locator('canvas');
  for (const id of [1, 2]) {
    await scene.dispatchEvent('pointerdown', {
      pointerType: 'touch',
      pointerId: id,
      isPrimary: id === 1,
      clientX: 900,
      clientY: id === 1 ? 400 : 200,
    });
  }
  await page.waitForTimeout(120);
  expect(await scene.getAttribute('data-phase')).toBe('showing');
  await page.locator('#advance').click();
  await page.mouse.move(500, 400);
  await page.mouse.move(680, 400, { steps: 6 });
  await page.keyboard.press('Escape');
  await page.locator('#action').click();
  await page.mouse.move(500, 400);
  await page.waitForTimeout(120);
  expect(await scene.getAttribute('data-phase')).toBe('showing');
  await expect(scene).toHaveAttribute('data-cue', 'wave');
});
