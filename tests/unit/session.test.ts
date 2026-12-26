import { test, expect } from 'vitest';
import { Session } from '../../src/game/session';

test('tempo livre, antes de começar e pausa não consomem a sessão', () => {
  const s = new Session();
  expect(s.remaining(90000)).toBe(Infinity);
  s.configure(2);
  expect(s.remaining(600000)).toBe(120000);
  s.resume(600000, false);
  expect(s.warning(704999)).toBe(false);
  expect(s.warning(705000)).toBe(true);
  s.pause(706000);
  expect(s.remaining(990000)).toBe(14000);
  s.resume(990000, false);
  expect(s.remaining(1004000)).toBe(0);
});
test('ritmo lento muda só a animação e prorrogar não afeta as escolhas', () => {
  const s = new Session();
  s.configure(5);
  s.resume(0, true);
  expect(s.motion(10000)).toBeLessThan(10000);
  expect(s.remaining(10000)).toBe(290000);
  s.pause(10000);
  const t = s.motion(10000);
  s.resume(40000, false);
  expect(s.motion(45000)).toBe(t + 5000);
  s.extend();
  expect(s.remaining(45000)).toBe(405000);
  s.pause(45000);
  s.configure(5);
  expect(s.remaining(55000)).toBe(405000);
  s.configure(0);
  expect(s.warning(1000000)).toBe(false);
});
test('encurtar uma sessão longa preserva o aviso completo', () => {
  const s = new Session();
  s.resume(0, false);
  s.pause(180000);
  s.configure(2);
  expect(s.remaining(180000)).toBe(15000);
  expect(s.warning(180000)).toBe(true);
});
