import { windows } from '../unit/windows';
import { fakeHand } from '../../src/dev/fakeHand';
import { free } from '../../src/game/space';
import { BubbleGame } from '../../src/game/bubbles';
import { test, expect, type Page } from '@playwright/test';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const state = (page: Page, value: string) => expect(page.locator('body')).toHaveAttribute('data-state', value);
const bubble = (page: Page, value: string) => expect(page.locator('canvas')).toHaveAttribute('data-phase', value);

test('simulação completa, sem câmera ou acesso de rede durante o jogo', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => {
      throw new Error('Câmera indevida');
    };
  });
  await page.goto('/?simulado');
  await page.locator('input[value=bolhas]').check();
  await expect(page.getByRole('heading', { name: 'Espelho Mágico' })).toBeVisible();
  await button(page, 'Jogar').click();
  await state(page, 'playing');
  await page.mouse.move(50, 300);
  const traffic: string[] = [];
  page.on('request', (request) => traffic.push(request.url()));
  await page.mouse.move(640, 396);
  await bubble(page, 'popping');
  await bubble(page, 'waiting');
  await bubble(page, 'ready');
  await page.mouse.move(230, 166);
  await bubble(page, 'popping');
  await button(page, 'Silenciar').click();
  await button(page, 'Pausar').click();
  await state(page, 'paused');
  await button(page, 'Continuar').click();
  await state(page, 'playing');
  await expect(button(page, 'Ativar som')).toBeVisible();
  await page.keyboard.press('Escape');
  await button(page, 'Encerrar').click();
  await state(page, 'ended');
  expect(traffic).toEqual([]);
  await button(page, 'Voltar ao início').click();
  await expect(button(page, 'Ativar som')).toBeVisible();
});

test('ajustes pelo teclado, alvo fixo e mão imóvel', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?simulado');
  await page.locator('input[value=bolhas]').check();
  const settings = button(page, 'Ajustes');
  await settings.focus();
  await page.keyboard.press('Enter');
  const volume = page.getByRole('slider', { name: 'Volume' });
  await expect(volume).toHaveValue('10');
  await volume.press('Home');
  await page.getByLabel('Manter no centro').press('Space');
  await page.keyboard.press('Escape');
  await expect(settings).toBeFocused();
  await expect(button(page, 'Ativar som')).toBeVisible();
  await button(page, 'Jogar').click();
  await page.mouse.move(640, 396);
  await bubble(page, 'popping');
  await bubble(page, 'ready');
  await page.mouse.move(645, 398);
  await bubble(page, 'ready');
  await page.mouse.move(120, 350);
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.phase === 'ready');
  await page.mouse.move(640, 396);
  await bubble(page, 'popping');
});

test('vídeo de teste passa pelo MediaPipe local e encerra sem microfone ou rede', async ({ page, context }) => {
  const urls: string[] = [];
  context.on('request', (request) => urls.push(request.url()));
  page.on('websocket', (ws) => urls.push(ws.url()));
  await page.goto('/');
  await page.locator('input[value=bolhas]').check();
  await button(page, 'Jogar').click();
  await state(page, 'playing');
  await expect(page.locator('video')).toBeVisible();
  expect(
    await page.evaluate(() => {
      const stream = document.querySelector('video')!.srcObject as MediaStream;
      return stream.getTracks().map((track) => track.kind);
    }),
  ).toEqual(['video']);
  expect(urls.some((url) => url.endsWith('/hand_landmarker.task'))).toBe(true);
  expect(urls.every((url) => url.startsWith('http://localhost:4175/'))).toBe(true);
  urls.length = 0;
  await context.setOffline(true);
  await page.waitForTimeout(900);
  await state(page, 'playing');
  expect(urls).toEqual([]);
  await button(page, 'Pausar').click();
  await state(page, 'paused');
  expect(await page.locator('video').evaluate((v) => (v as HTMLVideoElement).srcObject)).toBeNull();
  await context.setOffline(false);
  await button(page, 'Continuar').click();
  await state(page, 'playing');
  await button(page, 'Encerrar').click();
  await state(page, 'ended');
  expect(await page.locator('video').evaluate((v) => (v as HTMLVideoElement).srcObject)).toBeNull();
});

test('permissão negada deixa o controle com o adulto', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException('', 'NotAllowedError');
    };
  });
  await page.goto('/');
  await page.locator('input[value=bolhas]').check();
  await button(page, 'Jogar').click();
  await expect(page.getByRole('heading', { name: 'A câmera está bloqueada' })).toBeVisible();
  await button(page, 'Encerrar').click();
  await state(page, 'ended');
});

test('cancelamento da abertura impede a volta de uma câmera tardia', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () =>
      new Promise((resolve) => {
        const grant = () => {
          const track = new EventTarget();
          const stream = {
            getTracks: () => [
              Object.assign(track, {
                stop() {
                  document.body.dataset.stopped = 'yes';
                },
              }),
            ],
          };
          resolve(stream as unknown as MediaStream);
        };
        document.addEventListener('grant', grant, { once: true });
        document.body.dataset.requested = 'yes';
      });
  });
  await page.goto('/');
  await page.locator('input[value=bolhas]').check();
  await button(page, 'Jogar').click();
  await expect(page.locator('body')).toHaveAttribute('data-requested', 'yes');
  await button(page, 'Encerrar').click();
  await page.evaluate(() => document.dispatchEvent(new Event('grant')));
  await expect(page.locator('body')).toHaveAttribute('data-stopped', 'yes');
  await state(page, 'ended');
});

for (const [width, height] of [
  [375, 667],
  [768, 1024],
  [812, 375],
  [1920, 1080],
]) {
  test('controles acessíveis em ' + width + '×' + height, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/?simulado');
    await page.locator('input[value=bolhas]').check();
    await page.evaluate(() => document.fonts.ready);
    for (const name of ['Jogar', 'Ajustes', 'Silenciar']) {
      const box = await button(page, name).boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height).toBeLessThanOrEqual(height);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    }
    await button(page, 'Jogar').click();
    await page.mouse.move(width / 2, height * 0.55);
    await bubble(page, 'popping');
  });
}

test.describe('interação por toque', () => {
  test.use({ hasTouch: true });
  test('um toque curto não se perde entre quadros', async ({ page }) => {
    await page.goto('/?simulado');
    await page.locator('input[value=bolhas]').check();
    await button(page, 'Jogar').click();
    await page.touchscreen.tap(640, 396);
    await bubble(page, 'popping');
  });
});

async function hidePage(page: Page) {
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    Reflect.deleteProperty(document, 'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

test('ocultar a aba cancela a abertura e não reinicia ao voltar', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[value=bolhas]').check();
  await button(page, 'Jogar').click();
  await hidePage(page);
  await state(page, 'paused');
  expect(await page.locator('video').evaluate((v) => (v as HTMLVideoElement).srcObject)).toBeNull();
});

test('ocultar durante o jogo desliga a câmera e a retomada sem recursos locais oferece nova tentativa', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await page.locator('input[value=bolhas]').check();
  await button(page, 'Jogar').click();
  await state(page, 'playing');
  await hidePage(page);
  await state(page, 'paused');
  expect(await page.locator('video').evaluate((v) => (v as HTMLVideoElement).srcObject)).toBeNull();
  await context.route('**/*', (route) => route.abort('internetdisconnected'));
  await context.setOffline(true);
  await button(page, 'Continuar').click();
  await state(page, 'error');
  await expect(button(page, 'Tentar de novo')).toBeVisible();
  expect(await page.locator('video').evaluate((v) => (v as HTMLVideoElement).srcObject)).toBeNull();
});

test('girar a tela durante a preparação mantém proporção e centralização', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[value=bolhas]').check();
  await button(page, 'Jogar').click();
  await page.setViewportSize({ width: 720, height: 1024 });
  await state(page, 'playing');
  await expect(page.locator('canvas')).toHaveAttribute('width', '720');
  await expect(page.locator('canvas')).toHaveAttribute('height', '1024');
});

test('processamento travado interrompe a captura sem esperar por outra imagem', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[value=bolhas]').check();
  await button(page, 'Jogar').click();
  await state(page, 'playing');
  await page.evaluate(() => {
    window.createImageBitmap = () => new Promise<ImageBitmap>(() => {});
  });
  await state(page, 'error');
  expect(await page.locator('video').evaluate((v) => (v as HTMLVideoElement).srcObject)).toBeNull();
  await expect(button(page, 'Tentar de novo')).toBeVisible();
});

test('se a câmera não está disponível, somente o adulto pode escolher a simulação', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException('', 'NotFoundError');
    };
  });
  await page.goto('/');
  await page.locator('input[value=bolhas]').check();
  await button(page, 'Jogar').click();
  await expect(page.getByRole('heading', { name: 'Nenhuma câmera encontrada' })).toBeVisible();
  await state(page, 'error');
  await button(page, 'Testar sem câmera').click({ timeout: 2000 });
  await expect(page.getByText('Simulação', { exact: true })).toBeVisible();
  await page.mouse.move(640, 396);
  await bubble(page, 'popping');
});

test('dá para tocar no mesmo lugar depois de pausar e retomar a simulação', async ({ page }) => {
  await page.goto('/?simulado');
  await page.locator('input[value=bolhas]').check();
  await button(page, 'Jogar').click();
  await button(page, 'Pausar').click();
  await button(page, 'Continuar').click();
  await page.mouse.move(640, 396);
  await expect(page.locator('canvas')).toHaveAttribute('data-phase', 'popping', { timeout: 1000 });
});

test('uma volta toca as nove regiões com o dedo, sem acionar nenhum botão', async ({ browser }) => {
  const page = await browser.newPage({ hasTouch: true, viewport: { width: 1280, height: 720 } });
  try {
    const stamp = Date.parse('2026-12-26T12:00:00Z');
    await page.clock.install({ time: new Date(stamp) });
    await page.goto('/?simulado');
    await page.locator('input[value=bolhas]').check();
    await page.clock.pauseAt(new Date(stamp + 5000));
    await button(page, 'Jogar').tap();
    for (const [x, y] of [
      [640, 396], [230, 166], [640, 137], [1050, 166], [1100, 360],
      [1050, 569], [640, 590], [230, 569], [180, 360],
    ]) {
      await page.touchscreen.tap(x, y);
      await page.clock.runFor(64);
      await bubble(page, 'popping');
      await page.clock.fastForward(900);
      await page.clock.runFor(64);
      await bubble(page, 'ready');
    }
    await state(page, 'playing');
  } finally {
    await page.close();
  }
});

test('a bolha inteira cabe nos nove setores com o rótulo real e o aviso de fim', async ({ page }) => {
  await page.goto('/?simulado');
  await page.locator('input[value=bolhas]').check();
  await button(page, 'Jogar').click();
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of windows) {
    await page.setViewportSize({ width, height });
    const blocked = await page.evaluate(() => {
      const moon = document.querySelector<HTMLElement>('#goodbye')!;
      moon.hidden = false;
      const rects = ['pause', 'stop', 'settings', 'sound', 'mode', 'goodbye'].map((id) =>
        document.getElementById(id)!.getBoundingClientRect().toJSON(),
      );
      moon.hidden = true;
      return rects;
    });
    const view = { width, height, blocked };
    const g = new BubbleGame(view);
    const sectors = new Set<string>();
    for (let i = 0; i < 9; i++) {
      const { x, y, radius } = g.bubble;
      expect(free(view, { x, y, w: radius * 2, h: radius * 2 })).toBe(true);
      expect(radius).toBeGreaterThanOrEqual(22);
      sectors.add([Math.floor(3 * x / width), Math.floor(3 * y / height)].join());
      g.step(i * 1000, [fakeHand({ x, y, size: 55 })]);
      g.releasePointer();
      g.step(i * 1000 + 900, []);
    }
    expect(sectors.size, width + 'x' + height).toBe(9);
  }
});
