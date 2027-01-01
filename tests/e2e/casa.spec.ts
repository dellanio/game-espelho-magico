import { test, expect, type Page } from '@playwright/test';
import { windows } from '../unit/windows';

const nature = ['borboletas', 'pintura', 'jardim', 'aquario', 'alimentar'];
const house = ['coelhos', 'bichinho'];
const category = (p: Page, id: string) => p.locator('[data-group=' + id + ']');
const canvas = (p: Page) => p.locator('.scene canvas');
const phase = (p: Page, value: string) =>
  expect(canvas(p)).toHaveAttribute('data-phase', value, { timeout: 1500 });
const tick = (p: Page, ms: number) => p.clock.runFor(ms);

test('quatorze brincadeiras em três grupos, sem cortes ou câmera nas prévias', async ({ page: p }) => {
  await p.goto('/');
  await p.evaluate(() => document.fonts.ready);
  for (const [width, height] of [...windows, [720, 720], [768, 720], [1024, 768], [960, 1000]]) {
    let rowTop: number | undefined;
    await p.setViewportSize({ width, height });
    for (const [id, n] of [
      ['classicos', 7],
      ['natureza', 5],
      ['casa', 2],
    ] as const) {
      await category(p, id).click();
      await expect(p.getByRole('radio')).toHaveCount(n);
      if (Math.min(width, height) >= 720) {
        const top = (await p.locator('#groups').boundingBox())!.y;
        rowTop ??= top;
        expect(Math.abs(top - rowTop), width + 'x' + height + id).toBeLessThan(2);
      }
      for (const selector of ['#groups', '#quick-demo', '#mirror', '#start', '.choices']) {
        await expect(p.locator(selector), width + 'x' + height + selector).toBeInViewport({
          ratio: 1,
          timeout: 1200,
        });
      }
      expect(
        await p
          .locator('#groups button')
          .evaluateAll((nodes) =>
            nodes.every((el) => el.clientHeight >= 44 && el.scrollWidth <= el.clientWidth + 1),
          ),
        width + 'x' + height,
      ).toBe(true);
    }
  }
  await expect(p.locator('video')).toHaveJSProperty('srcObject', null);
});

for (const mode of [...nature, ...house])
  test('partida de ' + mode + ' com mão simulada', async ({ page: p }) => {
    const stamp = Date.parse('2026-12-26T12:00:00Z');
    await p.clock.install({ time: new Date(stamp) });
    await p.goto('/?simulado');
    await p.clock.pauseAt(new Date(stamp + 4500));
    await category(p, nature.includes(mode) ? 'natureza' : 'casa').click();
    await p.locator('input[value=' + mode + ']').check();
    const lens = p.locator('#mirror canvas');
    await expect(lens).toHaveAttribute('data-preview', mode);
    const pixels = () => lens.evaluate((c) => (c as HTMLCanvasElement).toDataURL());
    await tick(p, 750);
    const before = await pixels();
    await tick(p, 1200);
    expect(await pixels()).not.toBe(before);
    await p.locator('#sound').click();
    await p.locator('#start').click();
    await tick(p, 100);
    const requests: string[] = [];
    p.on('request', (r) => requests.push(r.resourceType()));
    const click = async (x: number, y: number) => {
      await p.mouse.click(x, y);
      await tick(p, 64);
    };
    const move = async (x: number, y: number) => {
      await p.mouse.move(x, y);
      await tick(p, 64);
    };
    if (mode === 'borboletas') {
      for (const x of [942, 338, 640]) {
        await click(x, 565);
        await tick(p, 1000);
        await phase(p, 'landed');
        await tick(p, 2300);
      }
    } else if (mode === 'pintura') {
      await p.mouse.move(500, 320);
      await p.mouse.down();
      await p.mouse.move(800, 320, { steps: 12 });
      await p.mouse.up();
      await tick(p, 80);
      const paint = () =>
        canvas(p).evaluate(
          (c) => (c as HTMLCanvasElement).getContext('2d')!.getImageData(640, 320, 1, 1).data[3],
        );
      expect(await paint()).toBeGreaterThan(200);
      await p.locator('#pause').click();
      await p.locator('#action').click();
      await tick(p, 100);
      expect(await paint()).toBeGreaterThan(200);
      await click(1220, 580);
      await expect(canvas(p)).toHaveAttribute('data-cue', 'borracha');
      await click(640, 320);
      await move(400, 320);
      expect(await paint()).toBe(0);
    } else if (mode === 'jardim') {
      for (const x of [338, 640, 942]) {
        await move(x, 505);
        await phase(p, 'watering');
        await tick(p, 1300);
      }
    } else if (mode === 'aquario') {
      await move(450, 320);
      await phase(p, 'following');
      await tick(p, 950);
      await phase(p, 'feeding');
      await move(900, 320);
      await phase(p, 'following');
    } else if (mode === 'alimentar') {
      for (const x of [338, 640, 942]) {
        if (x === 640) {
          await p.mouse.move(x, 553);
          await p.mouse.down();
          await p.mouse.move(640, 285, { steps: 8 });
          await p.mouse.up();
        } else {
          await click(x, 553);
          await phase(p, 'selected');
          await click(640, 285);
        }
        await tick(p, 64);
        await phase(p, 'eating');
        await tick(p, 1500);
      }
    } else {
      await p.locator('#place').click();
      await expect(p.locator('#place-info')).toBeVisible();
      await click(240, 300);
      if (mode === 'coelhos') {
        await click(620, 390);
        await click(940, 290);
        for (const [x, y] of [
          [940, 290],
          [240, 300],
          [620, 390],
        ]) {
          await click(x, y);
          await tick(p, 1100);
        }
      } else {
        await click(240, 300);
        await phase(p, 'purring');
        for (const [x, value] of [
          [338, 'eating'],
          [640, 'playing'],
          [942, 'sleeping'],
        ] as const) {
          await tick(p, 800);
          await click(x, 570);
          await phase(p, value);
        }
      }
      await expect(p.locator('#place-info')).toBeHidden();
    }
    if (['borboletas', 'jardim', 'alimentar', 'coelhos'].includes(mode)) {
      await phase(p, 'farewell');
      await p.clock.fastForward(4800);
      await tick(p, 64);
      await expect(p.locator('body')).toHaveAttribute('data-state', 'ended');
      await expect(p.locator('#message')).toHaveText('Parabéns!');
      await expect(p.locator('#farewell')).toBeVisible();
      await p.locator('#again').click();
    }
    await p.keyboard.press('Escape');
    await p.locator('#change').click();
    await expect(p.locator('input[value=' + mode + ']')).toBeChecked();
    expect(requests).toEqual([]);
  });

test('o adulto reposiciona com as setas e pode cancelar ou interromper na pausa', async ({ page: p }) => {
  await p.goto('/?simulado');
  await category(p, 'casa').click();
  await p.locator('#start').click();
  const pin = p.getByRole('button', { name: 'Posicionar na sala' });
  await pin.click();
  await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('Enter');
  await expect(p.locator('#place-info')).toContainText('2 de 3');
  await p.keyboard.press('Escape');
  await p.locator('#action').click();
  await expect(pin).toBeVisible();
  await pin.click();
  await p.mouse.click(270, 365);
  await p.mouse.click(270, 365);
  await expect(p.locator('#place-info')).toContainText('mais afastado');
  await p.getByRole('button', { name: 'Cancelar posicionamento' }).click();
  await pin.click();
  for (const key of ['ArrowLeft', 'Enter', 'Enter', 'ArrowRight', 'Enter']) await p.keyboard.press(key);
  await expect(p.locator('#place-info')).toBeHidden();
  await phase(p, 'ready');
  await p.mouse.click(320, 430);
  await phase(p, 'found');
});

test.describe('toque na sala', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 480 } });
  test('gatinho em tela pequena, sem animação na prévia e sem sobreposição com o botão', async ({
    page: p,
  }) => {
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.goto('/?simulado');
    await category(p, 'casa').tap();
    await p.getByRole('radio', { name: 'Meu Bichinho Virtual' }).tap();
    await expect(p.locator('#preview-toggle')).toBeHidden();
    await p.locator('#start').tap();
    await p.locator('#place').tap();
    const info = (await p.locator('#place-info').boundingBox())!;
    const pin = (await p.locator('#place').boundingBox())!;
    expect(info.x + info.width).toBeLessThan(pin.x);
    await p.touchscreen.tap(100, 220);
    await phase(p, 'ready');
    await p.touchscreen.tap(100, 220);
    await phase(p, 'purring');
    await p.locator('#stop').tap();
    await p.locator('#action').tap();
    await expect(p.locator('video')).toHaveJSProperty('srcObject', null);
  });
});

test('o vídeo sintético é o cenário da casa com o modelo original e sem áudio ou rede durante a rodada', async ({
  page: p,
  context,
}) => {
  test.setTimeout(60000);
  const traffic: string[] = [];
  let model = false,
    playing = false;
  context.on('request', (r) => {
    if (r.url().endsWith('/hand_landmarker.task')) model = true;
    if (playing) traffic.push(r.resourceType());
  });
  p.on('websocket', () => traffic.push('socket'));
  await p.goto('/');
  await category(p, 'casa').click();
  await p.locator('#start').click();
  await expect(p.locator('body')).toHaveAttribute('data-state', 'playing', { timeout: 45000 });
  playing = true;
  expect(model).toBe(true);
  await expect(p.locator('.room')).toBeHidden();
  await expect(p.locator('video')).toBeVisible();
  const tracks = await p
    .locator('video')
    .evaluateHandle((v) => ((v as HTMLVideoElement).srcObject as MediaStream).getTracks());
  expect(await tracks.evaluate((arr) => arr.map((t) => t.kind))).toEqual(['video']);
  await p.locator('#place').click();
  for (const [x, y] of [
    [230, 300],
    [630, 350],
    [1020, 410],
  ])
    await p.mouse.click(x, y);
  await expect(p.locator('#place-info')).toBeHidden();
  await phase(p, 'ready');
  await p.locator('#pause').click();
  await expect(p.locator('video')).toHaveJSProperty('srcObject', null);
  expect(await tracks.evaluate((arr) => arr.every((t) => t.readyState === 'ended'))).toBe(true);
  expect(traffic).toEqual([]);
});

test('paleta por toque e clique com câmera ligada', async ({ browser }) => {
  const p = await browser.newPage({ hasTouch: true, viewport: { width: 1280, height: 720 } });
  try {
    await p.goto('/');
    await category(p, 'natureza').click();
    await p.locator('input[value=pintura]').check();
    await p.locator('#start').click();
    await expect(p.locator('body')).toHaveAttribute('data-state', 'playing', { timeout: 20000 });
    await p.touchscreen.tap(640, 583);
    await expect(canvas(p)).toHaveAttribute('data-cue', 'verde');
    await p.mouse.click(930, 583);
    await expect(canvas(p)).toHaveAttribute('data-cue', 'azul');
  } finally {
    await p.close();
  }
});
