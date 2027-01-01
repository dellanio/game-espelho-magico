import { Shapes, shapes } from '../../src/game/shapes';
import { Turns } from '../../src/game/turns';
import { Chimes } from '../../src/game/chimes';
import { Basket } from '../../src/game/basket';
import { test, expect } from '@playwright/test';
import { windows } from '../unit/windows';
test('todos os cartões e novo início em cada janela', async ({ page }) => {
  await page.goto('/?simulado');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('option[value=mist]')).toHaveText('Brisa');
  for (const [width, height] of windows) {
    await page.setViewportSize({ width, height });
    await expect(page.locator('#quick-demo')).toBeInViewport({ ratio: 1, timeout: 1200 });
    await page.locator('input[value=encaixe]').check();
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

import { free } from '../../src/game/space';
import { Fog } from '../../src/game/fog';
test('folgas reais com a lua e o rótulo de simulação, teclado, alvos e contraste', async ({ page }) => {
  await page.goto('/?simulado');
  await page.locator('input[value=nevoa]').check();
  await page.locator('#start').click();
  await page.keyboard.press('Tab');
  expect(await page.locator(':focus-visible').count()).toBe(1);
  for (const [width, height] of windows) {
    await page.setViewportSize({ width, height });
    const blocked = await page.evaluate(() => {
      const moon = document.querySelector<HTMLElement>('#goodbye')!;
      moon.hidden = false;
      const boxes = Array.from(
        document.querySelectorAll<HTMLElement>('#pause,#stop,#sound,#settings,#guide,#mode,#goodbye'),
      )
        .filter((e) => !e.hidden)
        .map((e) => e.getBoundingClientRect().toJSON());
      moon.hidden = true;
      return boxes;
    });
    const v = { width, height, blocked };
    for (const center of [true, false]) {
      const puzzle = new Shapes(v, center);
      for (const key of shapes) {
        expect(free(v, puzzle.slots[key])).toBe(true);
        expect(free(v, puzzle.pieces[key])).toBe(true);
      }
      const turns = new Turns(v, center);
      for (const b of [turns.target, turns.other, turns.boat]) expect(free(v, b)).toBe(true);
      const chimes = new Chimes(
        { ...v, blocked: blocked.filter((r) => r.left < width / 2 || r.top < height / 2) },
        center,
      );
      for (const pad of chimes.pads) expect(free(v, pad.box)).toBe(true);
      const basket = new Basket(v, center);
      for (const b of [basket.origin, basket.left, basket.right, ...basket.end])
        expect(free(v, b)).toBe(true);
      const fog = new Fog(v, center);
      for (let i = 0; i < 4; i++) {
        const t = i * 1600;
        expect(free(v, fog.cloud), width + 'x' + height).toBe(true);
        if (fog.trail) expect(free(v, fog.trail)).toBe(true);
        fog.step(t + 800, []);
        fog.advance(t + 850);
        fog.advance(t + 900);
        fog.step(t + 1500, []);
      }
      expect(free(v, fog.group)).toBe(true);
    }
    for (const b of blocked)
      if (b.height > 41) expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
  }
  const luminance = (hex: string) =>
    hex
      .match(/../g)!
      .map((pair) => parseInt(pair, 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
  for (const [ink, bg] of [
    ['472e61', 'ecdcff'],
    ['7745a0', 'fffff7'],
    ['13495d', 'fffff7'],
    ['00665f', 'fffff7'],
    ['4f2d35', 'ffbb44'],
  ])
    expect((luminance(bg) + 0.05) / (luminance(ink) + 0.05)).toBeGreaterThanOrEqual(4.5);
});

test('sete cartões com orientação para a dupla na entrada ou na pausa', async ({ page }) => {
  await page.goto('/?simulado');
  await expect(page.getByRole('radio')).toHaveCount(7, { timeout: 1200 });
  for (const [width, height] of windows) {
    await page.setViewportSize({ width, height });
    await page.getByRole('radio', { name: 'Minha vez, sua vez' }).check();
    const help = page.getByText('Uma mão de cada pessoa, uma de cada lado.', { exact: true });
    await expect(page.locator('#privacy')).toBeVisible();
    await expect(page.locator('#quick-demo')).toBeInViewport({ ratio: 1, timeout: 1300 });
    const wide = Math.min(width, height) >= 720;
    if (wide) await expect(help.filter({ visible: true })).toBeInViewport({ ratio: 1 });
    await page.locator('#start').click();
    await page.locator('#pause').click();
    if (!wide) await expect(help.filter({ visible: true })).toBeInViewport({ ratio: 1 });
    await expect(page.locator('#finish')).toBeInViewport({ ratio: 1, timeout: 1200 });
    await page.locator('#change').click();
  }
});
