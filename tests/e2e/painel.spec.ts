import { test, expect } from '@playwright/test';

test('ajustes com teclado, cancelar, restaurar e manter silêncio entre modos', async ({ page }) => {
  await page.goto('/?simulado');
  await page.locator('#sound').click();
  const settings = page.locator('#settings');
  await settings.press('Enter');
  const duration = page.getByLabel('Duração', { exact: true });
  await expect(duration).toHaveValue('0');
  await duration.selectOption('5');
  await page.getByLabel('Cores').selectOption('mist');
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(settings).toBeFocused();
  await settings.click();
  await expect(duration).toHaveValue('0');
  await expect(page.getByLabel('Cores')).toHaveValue('lagoon');
  await page.getByLabel('Cores').selectOption('lilac');
  await page.getByLabel('Ritmo').selectOption('slow');
  await page.getByLabel('Reduzir movimento').check();
  await page.getByText('Pronto').click();
  await page.getByRole('radio', { name: 'Imitar' }).check();
  await page.locator('#start').click();
  await page.mouse.move(840, 400);
  await expect(page.locator('body')).toHaveAttribute('data-palette', 'lilac');
  await settings.click();
  await expect(page.locator('body')).toHaveAttribute('data-state', 'paused');
  await expect(page.getByLabel('Ritmo')).toHaveValue('slow');
  await expect(page.getByLabel('Reduzir movimento')).toBeChecked();
  await page.getByText('Pronto').click();
  await page.locator('#change').click();
  await page.getByRole('radio', { name: 'Olhar junto' }).check();
  await settings.click();
  await expect(page.getByLabel('Cores')).toHaveValue('lilac');
  await page.getByText('Restaurar padrões').click();
  await expect(page.getByLabel('Cores')).toHaveValue('lagoon');
  await expect(page.getByLabel('Volume', { exact: true })).toHaveValue('0');
  await page.getByText('Pronto').click();
  await expect(page.getByLabel('Ativar som')).toBeVisible();
  await expect(page.locator('#privacy')).toContainText('Sem câmera');
});

test('aviso, pausa, prorrogação e fim sem contagem na tela', async ({ page }) => {
  await page.clock.install();
  await page.goto('/?simulado');
  await page.locator('#settings').click();
  await page.getByLabel('Duração', { exact: true }).selectOption('2');
  await page.getByText('Pronto').click();
  await page.locator('#start').click();
  await page.mouse.move(640, 396);
  const extra = page.getByRole('button', { name: 'Prolongar por dois minutos' });
  await page.clock.fastForward(101000);
  await expect(extra).toBeHidden();
  await page.clock.fastForward(5000);
  await expect(extra).toBeVisible();
  await page.locator('#pause').click();
  await page.clock.fastForward(300000);
  await page.locator('#action').click();
  await expect(extra).toBeVisible();
  await extra.click();
  await expect(extra).toBeHidden();
  await page.clock.fastForward(120000);
  await expect(extra).toBeVisible();
  await page.clock.fastForward(16000);
  await expect(page.locator('body')).toHaveAttribute('data-state', 'ended');
  await expect(extra).toBeHidden();
  await page.getByText('Voltar ao início').click();
  await page.locator('#start').click();
  await expect(extra).toBeHidden();
});

test('o rodapé do painel e os controles continuam livres quando o áudio falha', async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 600 });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'AudioContext', { value: undefined });
  });
  await page.goto('/?simulado');
  await page.locator('#settings').click();
  await expect(page.locator('.done')).toBeInViewport({ ratio: 1, timeout: 1000 });
  await page.locator('.done').click();
  await page.setViewportSize({ width: 375, height: 667 });
  await page.locator('[value=imitar]').check();
  await page.locator('#start').click();
  await expect(page.locator('#audio-warning')).toBeHidden();
  await page.locator('#repeat').click();
  await page.locator('#pause').click();
  await expect(page.locator('#audio-warning')).toBeVisible();
});

test('a distribuição elimina o envio periódico de métricas antes de ligar a câmera', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const files = readdirSync('dist/assets').filter((f) => f.endsWith('.js'));
  expect(files.some((f) => f.startsWith('worker-'))).toBe(true);
  for (const file of files) {
    const code = readFileSync('dist/assets/' + file, 'utf8');
    expect(code.includes('odml.pa.googleapis.com')).toBe(false);
  }
});
