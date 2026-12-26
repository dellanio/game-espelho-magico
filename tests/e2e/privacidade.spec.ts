import { test, expect } from '@playwright/test';

test('mais de um minuto de Bolhas com vídeo sintético, sem comunicação', async ({ page, context }) => {
  test.setTimeout(120_000);
  const home = 'http://localhost:4175/';
  const sent: string[] = [];
  let playing = false;
  // O contexto também enxerga os pedidos do worker, que a política da página não alcança.
  await context.route('**/*', (route) => {
    const request = route.request();
    if (!playing && request.url().startsWith(home)) return route.continue();
    sent.push(`${request.method()} ${request.url()}`);
    return route.abort();
  });
  page.on('websocket', (socket) => sent.push(socket.url()));
  await page.goto('/');
  await page.getByRole('button', { name: 'Jogar', exact: true }).click();
  await expect(page.locator('body')).toHaveAttribute('data-state', 'playing', { timeout: 30_000 });
  playing = true;
  // O coletor da biblioteca de rastreio dispara 60 s depois da abertura, no relógio do worker.
  await page.waitForTimeout(65_000);
  await expect(page.locator('body')).toHaveAttribute('data-state', 'playing');
  expect(sent).toEqual([]);
  await page.getByRole('button', { name: 'Encerrar', exact: true }).click();
  expect(await page.locator('video').evaluate((v) => (v as HTMLVideoElement).srcObject)).toBeNull();
});
