import { test, expect, type Page } from '@playwright/test';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const state = (page: Page, value: string) => expect(page.locator('body')).toHaveAttribute('data-state', value);
const bubble = (page: Page, value: string) => expect(page.locator('canvas')).toHaveAttribute('data-phase',value);

test('simulação completa, sem câmera ou acesso de rede durante o jogo', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => { throw new Error('Câmera indevida'); };
  });
  await page.goto('/?simulado');
  await expect(page.getByRole('heading',{name:'Espelho Mágico'})).toBeVisible();
  await button(page,'Jogar').click();
  await state(page,'playing');
  await page.mouse.move(50,300);
  const traffic: string[] = [];
  page.on('request', request => traffic.push(request.url()));
  await page.mouse.move(640,396);
  await bubble(page,'popping');
  await bubble(page,'waiting');
  await bubble(page,'ready');
  await page.mouse.move(384,396);
  await bubble(page,'popping');
  await button(page,'Silenciar').click();
  await button(page,'Pausar').click();
  await state(page,'paused');
  await button(page,'Continuar').click();
  await state(page,'playing');
  await expect(button(page,'Ativar som')).toBeVisible();
  await page.keyboard.press('Escape');
  await button(page,'Encerrar').click();
  await state(page,'ended');
  expect(traffic).toEqual([]);
  await button(page,'Voltar ao início').click();
  await expect(button(page,'Ativar som')).toBeVisible();
});

test('ajustes pelo teclado, alvo fixo e mão imóvel', async ({ page }) => {
  await page.emulateMedia({ reducedMotion:'reduce' });
  await page.goto('/?simulado');
  const settings = button(page,'Ajustes');
  await settings.focus();
  await page.keyboard.press('Enter');
  const volume = page.getByRole('slider', {name:'Volume'});
  await expect(volume).toHaveValue('10');
  await volume.press('Home');
  await page.getByLabel('Manter no centro').press('Space');
  await page.keyboard.press('Escape');
  await expect(settings).toBeFocused();
  await expect(button(page,'Ativar som')).toBeVisible();
  await button(page,'Jogar').click();
  await page.mouse.move(640,396);
  await bubble(page,'popping');
  await bubble(page,'ready');
  await page.mouse.move(645,398);
  await bubble(page,'ready');
  await page.mouse.move(120,350);
  await page.waitForFunction(() => document.querySelector('canvas')?.dataset.phase === 'ready');
  await page.mouse.move(640,396);
  await bubble(page,'popping');
});

test('vídeo de teste passa pelo MediaPipe local e encerra sem microfone ou rede', async ({ page, context }) => {
  const urls: string[] = [];
  context.on('request', request => urls.push(request.url()));
  page.on('websocket', ws => urls.push(ws.url()));
  await page.goto('/');
  await button(page,'Jogar').click();
  await state(page,'playing');
  await expect(page.locator('video')).toBeVisible();
  expect(await page.evaluate(() => {
    const stream = document.querySelector('video')!.srcObject as MediaStream;
    return stream.getTracks().map(track=>track.kind);
  })).toEqual(['video']);
  expect(urls.some(url => url.endsWith('/hand_landmarker.task'))).toBe(true);
  expect(urls.every(url => url.startsWith('http://localhost:4175/'))).toBe(true);
  urls.length = 0;
  await context.setOffline(true);
  await page.waitForTimeout(900);
  await state(page,'playing');
  expect(urls).toEqual([]);
  await button(page,'Pausar').click();
  await state(page,'paused');
  expect(await page.locator('video').evaluate(v=>(v as HTMLVideoElement).srcObject)).toBeNull();
  await context.setOffline(false);
  await button(page,'Continuar').click();
  await state(page,'playing');
  await button(page,'Encerrar').click();
  await state(page,'ended');
  expect(await page.locator('video').evaluate(v=>(v as HTMLVideoElement).srcObject)).toBeNull();
});

test('permissão negada deixa o controle com o adulto', async ({page}) => {
  await page.addInitScript(()=>{
    navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('', 'NotAllowedError'); };
  });
  await page.goto('/');
  await button(page,'Jogar').click();
  await expect(page.getByRole('heading',{name:'A câmera está bloqueada'})).toBeVisible();
  await button(page,'Encerrar').click();
  await state(page,'ended');
});

test('cancelamento da abertura impede a volta de uma câmera tardia', async ({ page })=>{
  await page.addInitScript(()=>{
    navigator.mediaDevices.getUserMedia = () => new Promise(resolve => {
      const grant = () => {
        const track = new EventTarget();
        const stream = { getTracks:()=>[Object.assign(track,{stop(){ document.body.dataset.stopped = 'yes'; }})] };
        resolve(stream as unknown as MediaStream);
      };
      document.addEventListener('grant',grant,{once:true});
      document.body.dataset.requested = 'yes';
    });
  });
  await page.goto('/');
  await button(page,'Jogar').click();
  await expect(page.locator('body')).toHaveAttribute('data-requested','yes');
  await button(page,'Encerrar').click();
  await page.evaluate(()=>document.dispatchEvent(new Event('grant')));
  await expect(page.locator('body')).toHaveAttribute('data-stopped','yes');
  await state(page,'ended');
});

for (const [width,height] of [[375,667],[768,1024],[812,375],[1920,1080]]) {
  test('controles acessíveis em '+width+'×'+height,async ({page})=>{
    await page.setViewportSize({width,height});
    await page.goto('/?simulado');
    await page.evaluate(()=>document.fonts.ready);
    for (const name of ['Jogar','Ajustes','Silenciar']) {
      const box = await button(page,name).boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y+box!.height).toBeLessThanOrEqual(height);
      expect(box!.x+box!.width).toBeLessThanOrEqual(width);
    }
    await button(page,'Jogar').click();
    await page.mouse.move(width/2,height*.55);
    await bubble(page,'popping');
  });
}
