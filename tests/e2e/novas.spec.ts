import { test, expect, type Page } from '@playwright/test';
import { fakeHand } from '../../src/dev/fakeHand';
const games = ['encaixe', 'nevoa', 'cesta', 'sons', 'vez'];
const scene = (p: Page) => p.locator('.scene canvas');
const phase = async (p: Page, name: string) =>
  expect(scene(p)).toHaveAttribute('data-phase', name, { timeout: 1500 });
async function press(p: Page, id: string) {
  await p.locator('#' + id).focus();
  await p.keyboard.press('Enter');
}
async function tick(p: Page, ms: number) {
  await p.clock.fastForward(ms);
  await p.clock.runFor(64);
}
async function fakeTracker(p: Page) {
  await p.addInitScript(() => {
    class Points {
      onmessage?: (event: MessageEvent) => void;
      constructor() {
        window.addEventListener('points', () => this.send(performance.now()));
      }
      send(time: number) {
        const v = document.querySelector('video')!;
        const scale = Math.max(innerWidth / v.videoWidth, innerHeight / v.videoHeight);
        const points = JSON.parse(document.body.dataset.points || '[]') as { x: number; y: number }[];
        const hands = points.length
          ? [
              {
                side: 'right',
                landmarks: points.map(({ x, y }) => ({
                  x: 0.5 - (x - innerWidth / 2) / (v.videoWidth * scale),
                  y: 0.5 + (y - innerHeight / 2) / (v.videoHeight * scale),
                  z: 0,
                })),
              },
            ]
          : [];
        this.onmessage?.(new MessageEvent('message', { data: { type: 'result', hands, time } }));
      }
      postMessage(m: { type: string; bitmap?: ImageBitmap; time: number }) {
        m.bitmap?.close();
        queueMicrotask(() =>
          m.type === 'init'
            ? this.onmessage?.(new MessageEvent('message', { data: { type: 'ready' } }))
            : this.send(m.time),
        );
      }
      terminate() {
        this.onmessage = undefined;
      }
    }
    window.Worker = Points as unknown as typeof Worker;
  });
}
for (const mode of games)
  for (const variant of [
    'normal',
    'lagoon',
    'mist',
    'lilac',
    'camera',
    ...(mode === 'encaixe' || mode === 'cesta' || mode === 'vez' ? ['toque'] : []),
  ]) {
    test(mode + ' até o fim ' + variant, async ({ page: p }) => {
      const camera = variant === 'camera',
        touch = variant === 'toque',
        slow = !camera && !touch && variant !== 'normal';
      const finger = touch ? await p.context().newCDPSession(p) : undefined;
      let down = false;
      const stamp = Date.parse('2026-12-26T12:00:00Z');
      await p.clock.install({ time: new Date(stamp) });
      if (camera) await fakeTracker(p);
      else
        await p.addInitScript(() => {
          navigator.mediaDevices.getUserMedia = () => {
            document.body.dataset.requested = 'yes';
            throw Error();
          };
        });
      await p.goto(camera ? '/' : '/?simulado');
      await p.locator('input[value=bolhas]').focus();
      for (let i = 0; i < 2 + games.indexOf(mode); i++) await p.keyboard.press('ArrowRight');
      await expect(p.locator('#mirror canvas')).toHaveAttribute('data-preview', mode, { timeout: 1000 });
      await press(p, 'settings');
      if (slow) {
        await p.locator('#reduce').focus();
        await p.keyboard.press('Space');
        for (const [id, n] of [
          ['colors', ['lagoon', 'mist', 'lilac'].indexOf(variant)],
          ['pace', 1],
        ] as const) {
          await p.locator('#' + id).focus();
          for (let i = 0; i < n; i++) await p.keyboard.press('ArrowDown');
        }
      }
      if (mode === 'sons') {
        await p.locator('#duration').focus();
        await p.keyboard.press('ArrowDown');
      }
      await p.locator('.done').focus();
      await p.keyboard.press('Enter');
      await expect(p.locator('body')).toHaveAttribute('data-palette', slow ? variant : 'lagoon');
      await press(p, 'start');
      await expect(p.locator('body')).toHaveAttribute('data-state', 'playing');
      await p.clock.pauseAt(new Date((await p.evaluate(() => Date.now())) + 250));
      const wait = async (ms: number) => {
        while (camera && ms > 240) {
          await p.evaluate(() => window.dispatchEvent(new Event('points')));
          await p.clock.fastForward(200);
          ms -= 200;
        }
        if (camera) {
          await p.evaluate(() => window.dispatchEvent(new Event('points')));
          await p.clock.fastForward(ms);
          // Uma nova leitura com o relógio já avançado, antes do desenho.
          // O filtro descarta pontos que chegam com o mesmo instante do quadro anterior.
          await p.evaluate(() => window.dispatchEvent(new Event('points')));
          await p.clock.runFor(64);
        } else await tick(p, Math.ceil(ms / (slow ? 0.65 : 1)));
      };
      if (camera) await wait(920);
      const move = async (x: number, y: number) => {
        if (camera) {
          await p.clock.runFor(48);
          await p.evaluate(
            (points) => {
              document.body.dataset.points = JSON.stringify(points);
              window.dispatchEvent(new Event('points'));
            },
            fakeHand({ x: mode === 'nevoa' ? x : x - 34, y: mode === 'nevoa' ? y : y - 106, size: 88 })
              .points,
          );
        } else if (finger) {
          await finger.send('Input.dispatchTouchEvent', {
            type: down ? 'touchMove' : 'touchStart',
            touchPoints: [{ x, y }],
          });
          down = true;
        } else await p.mouse.move(x, y);
      };
      if (!camera) {
        await press(p, 'sound');
        await press(p, 'pause');
        await tick(p, 45000);
        await press(p, 'action');
        await press(p, 'sound');
        if (mode !== 'sons') await press(p, 'repeat');
        await wait(850);
      }
      if (mode === 'encaixe') {
        for (const [key, x, target] of [
          ['quadrado', 366, 640],
          ['triangulo', 640, 914],
          ['circulo', 914, 366],
        ] as const) {
          await phase(p, 'ready');
          await move(x, 504);
          if (!finger && !camera) await p.mouse.down();
          await wait(90);
          await phase(p, 'carrying');
          await expect(scene(p)).toHaveAttribute('data-cue', key);
          for (let step = 1; step <= 6; step++)
            await move(x + (target - x) * step / 6, 504 - 259 * step / 6);
          if (finger) {
            await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
            down = false;
          } else if (!camera) await p.mouse.up();
          await wait(110);
          await phase(p, 'placed');
          await wait(1000);
        }
      }
      if (mode === 'nevoa') {
        for (const [i, cue] of ['peixe', 'tartaruga', 'cavalo-marinho', 'caranguejo'].entries()) {
          await phase(p, 'ready');
          await expect(scene(p)).toHaveAttribute('data-cue', cue);
          const x = [640, 410, 870, 640][i];
          for (let dx = -180; dx <= 180; dx += 60) await move(x + dx, 400);
          await wait(100);
          await phase(p, 'found');
          if (!camera && i === 0) {
            await press(p, 'advance');
            await wait(70);
          } else await wait(2600);
          await phase(p, 'leaving');
          await wait(610);
          if (i < 3) await wait(810);
        }
      }
      if (mode === 'cesta') {
        const drag = async (x: number, y: number) => {
          for (let i = 1; i <= 5; i++) await move(640 + ((x - 640) * i) / 5, 395 + ((y - 395) * i) / 5);
          await wait(400);
        };
        for (const [i, cue] of ['estrela', 'estrela', 'concha', 'concha', 'estrela', 'concha'].entries()) {
          await phase(p, 'ready');
          await expect(scene(p)).toHaveAttribute('data-cue', cue);
          await move(640, 395);
          await wait(350);
          await phase(p, 'carrying');
          if (i === 2 && !camera) {
            await drag(310, 536);
            await wait(825);
            await phase(p, 'returning');
            await wait(675);
            await phase(p, 'ready');
            await move(640, 395);
            await wait(365);
          }
          await drag(cue === 'estrela' ? 308 : 972, 525);
          await phase(p, 'delivering');
          if (finger) {
            await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
            down = false;
          }
          await wait(1450);
          if (i < 5) await wait(i === 1 ? 1250 : 450);
        }
      }
      if (mode === 'vez') {
        const tap = async (x: number) => {
          await move(x, 432);
          if (finger) {
            await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
            down = false;
          }
          await wait(110);
        };
        for (let i = 0; i < 6; i++) {
          const x = i % 2 ? 1050 : 230;
          await phase(p, 'ready');
          await expect(scene(p)).toHaveAttribute('data-cue', i % 2 ? 'right' : 'left');
          await tap(1280 - x);
          await phase(p, 'ready');
          await tap(x);
          await phase(p, 'placing');
          await wait(1350);
          if (i < 5) await wait(850);
        }
      }
      if (mode === 'sons') {
        await expect(p.locator('#guide')).toBeHidden();
        for (const muted of [false, true]) {
          if (muted) await press(p, 'sound');
          for (const [cue, x, y] of [
            ['caracol', 256, 432],
            ['concha', 640, 547],
            ['flor', 1024, 432],
          ] as const) {
            await move(x, y);
            await wait(520);
            await phase(p, 'sounding');
            await expect(scene(p)).toHaveAttribute('data-cue', cue, { timeout: 1200 });
            await wait(1150);
            await phase(p, 'sounding');
            await move(642, 140);
            await wait(720);
            await phase(p, 'ready');
          }
        }
        if (camera) {
          for (let i = 0; i < 30 && (await p.locator('#pause').isVisible()); i++) {
            await p.evaluate(() => window.dispatchEvent(new Event('points')));
            await tick(p, 4350);
          }
        } else await tick(p, 120001);
      } else {
        await phase(p, 'farewell');
        await expect(p.locator('#guide')).toBeHidden();
        if (!camera) {
          await press(p, 'pause');
          await tick(p, 20000);
          await press(p, 'action');
        }
        await wait(5010);
      }
      await expect(p.locator('body')).toHaveAttribute('data-state', 'ended', { timeout: 1500 });
      await expect(p.locator('video')).toHaveJSProperty('srcObject', null);
      if (!camera) {
        await press(p, 'again');
        await wait(100);
        await expect(p.locator('body')).toHaveAttribute('data-state', 'playing');
        expect(await p.locator('body').getAttribute('data-requested')).toBeNull();
      }
    });
  }
test('Névoa com toque', async ({ browser }) => {
  const p = await browser.newPage({ hasTouch: true, viewport: { width: 1280, height: 720 } });
  await p.goto('/?simulado');
  await p.locator('[value=nevoa]').tap();
  await p.locator('#start').tap();
  await phase(p, 'ready');
  for (const x of [540, 620, 720]) await p.touchscreen.tap(x, 400);
  await phase(p, 'found');
  await p.close();
});
// Cada sessão tem seu próprio intervalo de 65 s e um único rastreador em execução.
for (const mode of games) {
  test(mode + ' com MediaPipe local e vídeo sintético por mais de um minuto', async ({ browser }) => {
    test.setTimeout(120000);
    const context = await browser.newContext();
    try {
      const p = await context.newPage(),
        requests: string[] = [];
      let running = false,
        model = false;
      const forbidden = (url: string) => running || !url.startsWith('http://localhost:4175/');
      context.on('request', (r) => {
        if (r.url().endsWith('/hand_landmarker.task')) model = true;
        if (forbidden(r.url())) requests.push(r.resourceType());
      });
      p.on('websocket', () => requests.push('socket'));
      await context.route('**/*', (route) =>
        forbidden(route.request().url()) ? route.abort() : route.continue(),
      );
      await p.goto('/');
      await p.locator('input[value=' + mode + ']').check();
      await press(p, 'start');
      await expect(p.locator('body')).toHaveAttribute('data-state', 'playing', { timeout: 45000 });
      running = true;
      expect(model).toBe(true);
      expect(
        await p
          .locator('video')
          .evaluate((v) => ((v as HTMLVideoElement).srcObject as MediaStream).getAudioTracks().length),
      ).toBe(0);
      await p.waitForTimeout(65000);
      await expect(p.locator('body')).toHaveAttribute('data-state', 'playing');
      await phase(p, 'ready');
      expect(requests, mode).toEqual([]);
      await press(p, 'stop');
      await expect(p.locator('video')).toHaveJSProperty('srcObject', null);
    } finally {
      await context.close();
    }
  });
}

test('Névoa congela a descoberta na pausa e passa sozinha para a tartaruga', async ({ page: p }) => {
  const stamp = Date.parse('2026-12-26T12:00:00Z');
  await p.clock.install({ time: new Date(stamp) });
  await p.goto('/?simulado');
  await p.clock.pauseAt(new Date(stamp + 5000));
  await p.locator('[value=nevoa]').check();
  await press(p, 'start');
  await tick(p, 850);
  await p.mouse.move(460, 400);
  await p.mouse.move(820, 400, { steps: 6 });
  await tick(p, 900);
  await phase(p, 'found');
  await press(p, 'pause');
  await tick(p, 30000);
  await press(p, 'action');
  await tick(p, 1000);
  await phase(p, 'found');
  await expect(scene(p)).toHaveAttribute('data-cue', 'peixe');
  await tick(p, 750);
  await phase(p, 'leaving');
  await tick(p, 610);
  await expect(scene(p)).toHaveAttribute('data-cue', 'tartaruga');
  await tick(p, 810);
  await phase(p, 'ready');
});
