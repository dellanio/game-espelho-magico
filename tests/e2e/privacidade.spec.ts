import { test, expect } from '@playwright/test';

test('vídeo sintético por mais de um minuto sem comunicação durante Imitar', async ({ page, context }) => {
  test.setTimeout(120000);
  const activity: string[] = [];
  let playing = false;
  context.on('request', (request) => {
    if (playing || !request.url().startsWith('http://localhost:4175/')) activity.push(request.resourceType());
  });
  page.on('websocket', () => activity.push('socket'));
  await context.route('**/*', (route) =>
    playing || !route.request().url().startsWith('http://localhost:4175/') ? route.abort() : route.continue(),
  );
  await page.goto('/');
  await page.locator('input[value=imitar]').check();
  await page.locator('#start').click();
  await expect(page.locator('body')).toHaveAttribute('data-state', 'playing', { timeout: 30000 });
  playing = true;
  // O coletor da dependência dispara em 60 s no Worker, cujo relógio independe do relógio da página.
  await page.waitForTimeout(65000);
  await expect(page.locator('body')).toHaveAttribute('data-state', 'playing');
  expect(activity).toEqual([]);
  await page.locator('#stop').click();
  expect(await page.locator('video').evaluate((v) => (v as HTMLVideoElement).srcObject)).toBeNull();
});
