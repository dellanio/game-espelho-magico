import { distance, type Vec2, type Hand } from '../core/types';
import { palm } from './imitate';
import { Activity, hit } from './playfield';
import type { PointerAction } from './shapes';
import { Gate, type View } from './space';

export class Butterflies extends Activity {
  readonly visited = new Set<number>();
  active = -1;
  get flowers() {
    return this.field.row(3, this.field.m * 0.24, 0.78);
  }
  get cue() {
    return ['azul', 'rosa', 'laranja'][this.active];
  }
  // O relógio da sessão já congela o voo na pausa.
  pause() {}
  visit(index: number, t: number) {
    if (this.phase !== 'ready' || index < 0 || this.visited.has(index)) return;
    this.active = index;
    this.start('approaching', t);
  }
  pointAt(x: number, y: number, t: number) {
    this.visit(this.flowers.findIndex(b => Math.hypot(x - b.x, y - b.y) <= b.w * 0.55), t);
  }
  step(t: number, hands: Hand[], pointer?: PointerAction) {
    if (this.ending(t)) return false;
    if (this.phase === 'approaching') {
      if (t - this.since < 950) return false;
      this.visited.add(this.active);
      this.start('landed', t);
      return true;
    }
    if (this.phase === 'landed') {
      if (t - this.since < 700) return false;
      this.start(this.visited.size === 3 ? 'farewell' : 'ready', t);
    }
    if (this.phase !== 'ready') return false;
    for (const hand of hands) {
      if (!this.field.visibleHand([hand])) continue;
      const tip = hand.points[8];
      if (!pointer) this.pointAt(tip.x, tip.y, t);
      this.visit(hit(this.flowers, hand, !!pointer), t);
    }
    return false;
  }
}

export type Stroke = { from: Vec2; to: Vec2; color: number };
export class Painting extends Activity {
  color = 0;
  stroke?: Stroke;
  private previous?: { id: number; point: Vec2 };
  private pressed = false;
  private holdColorUntil = 0;
  selectTool(x: number, y: number, t: number) {
    const index = this.tools.findIndex(b => Math.hypot(x - b.x, y - b.y) <= b.w * 0.56);
    if (index < 0) return;
    this.releasePointer();
    this.color = index;
    this.holdColorUntil = t + 700;
  }
  private changes: { time: number; from: number }[] = [];
  private lastSound = -Infinity;
  // A superfície recebe somente tinta. Nenhum quadro do vídeo entra nela.
  ink?: HTMLCanvasElement;
  get tools() {
    return this.field.row(5, Math.max(46, this.field.m * 0.118), 1);
  }
  get cue() {
    return ['rosa', 'ouro', 'verde', 'azul', 'borracha'][this.color];
  }
  releasePointer() {
    this.previous = this.stroke = undefined;
    this.pressed = false;
    this.phase = 'ready';
  }
  pause() {
    this.releasePointer();
  }
  endDrag() {
    this.releasePointer();
  }
  dispose() {
    this.ink = undefined;
  }
  step(t: number, hands: Hand[], pointer?: PointerAction) {
    if (pointer === 'idle') return false;
    if (pointer === 'down') this.pressed = true;
    if (pointer === 'move' && !this.pressed) return false;
    const h = hands.find((item) => item.id === this.previous?.id) ?? hands[0];
    if (!h) {
      this.releasePointer();
      return false;
    }
    const tools = this.tools;
    const index = hit(tools, h, !!pointer);
    const p = palm(h);
    const f = this.field;
    if (index >= 0 || p.y >= tools[0].y - tools[0].w * 0.6 || p.y < f.top || p.x < 0 || p.x > f.w) {
      this.previous = this.stroke = undefined;
      this.phase = 'ready';
      if (t < this.holdColorUntil || index < 0 || this.color === index) return false;
      if (!pointer) {
        // Com duas tintas sob a mesma mão, uma pequena oscilação não troca a seleção.
        const current = tools[this.color];
        if (hit([current], h) >= 0 && distance(p, current) <= distance(p, tools[index]) + current.w * 0.15)
          return false;
        this.changes = this.changes.filter((change) => t - change.time <= 1000);
        if (
          this.changes.length >= 3 ||
          this.changes.some((change) => change.from === index && t - change.time < 350)
        )
          return false;
        this.changes.push({ time: t, from: this.color });
      }
      this.color = index;
      if (t - this.lastSound < 350) return false;
      this.lastSound = t;
      return true;
    }
    const to = p;
    const from = this.previous?.id === h.id ? this.previous.point : to;
    this.stroke = { from, to, color: this.color };
    this.previous = { id: h.id, point: to };
    this.phase = 'painting';
    if (typeof document !== 'undefined') this.trace(this.stroke);
    return false;
  }
  private trace({ from, to, color }: Stroke) {
    if (!this.ink) {
      this.ink = document.createElement('canvas');
      this.ink.width = 1440;
      this.ink.height = 1080;
    }
    const c = this.ink.getContext('2d')!;
    const { w, height, m } = this.field;
    c.setTransform(this.ink.width / w, 0, 0, this.ink.height / height, 0, 0);
    c.globalCompositeOperation = color === 4 ? 'destination-out' : 'source-over';
    c.lineCap = 'round';
    c.lineWidth = m * (color === 4 ? 0.105 : 0.043);
    c.beginPath();
    if (distance(from, to) < 0.01) {
      c.fillStyle = inks[color];
      c.arc(to.x, to.y - this.field.top, c.lineWidth / 2, 0, 2 * Math.PI);
      c.fill();
      return;
    }
    c.strokeStyle = inks[color];
    c.moveTo(from.x, from.y - this.field.top);
    c.lineTo(to.x, to.y - this.field.top);
    c.stroke();
  }
}
export const inks = ['#eb5283', '#ffbc29', '#15b99d', '#6274ef', '#ffffff'];

export class Garden extends Activity {
  growth = [0, 0, 0];
  point?: Vec2;
  active = -1;
  private owner?: number;
  private last = 0;
  get pots() {
    return this.field.row(3, this.field.m * 0.245, 0.78);
  }
  get cue() {
    return ['margarida', 'girassol', 'papoula'][this.active];
  }
  releasePointer() {
    this.point = this.owner = undefined;
    this.active = -1;
    super.pause();
  }
  pause() {
    this.releasePointer();
  }
  step(t: number, hands: Hand[], pointer?: PointerAction) {
    if (this.ending(t)) return false;
    const pots = this.pots;
    const contacts = hands
      .map((hand) => ({ hand, index: hit(pots, hand, !!pointer) }))
      .filter(({ index }) => index >= 0 && this.growth[index] < 1);
    const wateringHand = contacts.find(({ hand }) => hand.id === this.owner) ?? contacts[0];
    const h = wateringHand?.hand ?? this.field.visibleHand(hands, this.owner);
    const i = wateringHand?.index ?? -1;
    this.point = h && palm(h);
    const watering = i >= 0;
    const elapsed = i === this.active && this.owner === h?.id ? Math.min(120, t - this.last) : 0;
    this.owner = h?.id;
    this.last = t;
    this.active = watering ? i : -1;
    this.phase = watering ? 'watering' : 'ready';
    if (!watering) return false;
    this.growth[i] = Math.min(1, this.growth[i] + elapsed / 1100);
    if (this.growth[i] === 1) {
      if (this.growth.every((n) => n === 1)) this.start('farewell', t);
      return true;
    }
    return false;
  }
}

export class Aquarium extends Activity {
  fish = this.school();
  point?: Vec2;
  private anchor?: Vec2;
  private owner?: number;
  private last = 0;
  private school() {
    return [0.24, 0.76, 0.32].map((x, i) =>
      this.field.box(x, 0.28 + i * 0.23, this.field.m * (0.21 - i * 0.02)),
    );
  }
  resetView(v: View, center: boolean) {
    super.resetView(v, center);
    this.fish = this.school();
  }
  releasePointer() {
    this.point = this.owner = this.anchor = undefined;
    this.phase = 'ready';
  }
  pause() {
    this.releasePointer();
  }
  step(t: number, hands: Hand[]) {
    const f = this.field;
    const h = f.visibleHand(hands, this.owner);
    const p = h && palm(h);
    const step = Math.min(0.25, (t - this.last) / 370);
    this.last = t;
    const idle = this.school();
    this.fish.forEach((fish, i) => {
      const target = p
        ? f.inside(
            {
              x: p.x + [-1, 1, -0.4][i] * fish.w * 0.78,
              y: p.y + [-0.48, -0.1, 0.85][i] * fish.w,
            },
            fish.w,
          )
        : idle[i];
      fish.x += (target.x - fish.x) * step;
      fish.y += (target.y - fish.y) * step;
    });
    if (!p || !this.anchor || this.owner !== h.id || distance(p, this.anchor) > f.m * 0.09) {
      this.start(p ? 'following' : 'ready', t);
      this.anchor = p;
      this.owner = h?.id;
    }
    this.point = p && f.inside(p, f.m * 0.09);
    if (this.phase === 'following' && t - this.since >= 850) {
      this.start('feeding', t);
      return true;
    }
    if (this.phase === 'feeding' && t - this.since >= 1400) this.phase = 'satisfied';
    return false;
  }
}

export class Feeding extends Activity {
  eaten = new Set<number>();
  index = -1;
  object?: Vec2;
  private owner?: number;
  private origin?: Vec2;
  private moved = false;
  private gate = new Gate();
  get food() {
    return this.field.row(3, this.field.m * 0.185, 0.87);
  }
  get mouth() {
    const f = this.field;
    return f.box(0.5, f.centered ? 0.43 : 0.36, Math.min(f.m * 0.225, f.height * 0.31));
  }
  get cue() {
    return ['cenoura', 'maca', 'morango'][this.index];
  }
  pause() {
    if (this.phase !== 'eating' && this.phase !== 'farewell') {
      this.phase = 'ready';
      this.index = -1;
    }
    this.gate.reset();
    this.owner = this.origin = this.object = undefined;
  }
  releasePointer() {
    if (this.phase === 'carrying') this.pause();
  }
  endDrag() {
    if (this.phase !== 'carrying') return;
    if (this.moved) this.pause();
    else {
      this.phase = 'selected';
      this.owner = this.origin = this.object = undefined;
    }
  }
  private eat(t: number) {
    this.eaten.add(this.index);
    this.start('eating', t);
    this.pause();
    return true;
  }
  step(t: number, hands: Hand[], pointer?: PointerAction) {
    if (this.ending(t)) return false;
    if (this.phase === 'eating') {
      if (t - this.since < 1400) return false;
      this.index = -1;
      this.start(this.eaten.size === 3 ? 'farewell' : 'ready', t);
      if (this.ending(t)) return false;
    }
    if (pointer === 'idle') return false;
    const food = this.food;
    const mouth = this.mouth;
    if (this.phase === 'carrying') {
      const h = hands.find((hand) => hand.id === this.owner);
      if (!h) {
        this.pause();
        return false;
      }
      const p = palm(h),
        start = this.origin!,
        b = food[this.index];
      this.object = this.field.inside({ x: b.x + p.x - start.x, y: b.y + p.y - start.y }, b.w);
      this.moved ||= distance(p, start) >= 8;
      if (this.moved && distance(mouth, this.object) <= mouth.w * 0.62) return this.eat(t);
      return false;
    }
    if (pointer === 'move') return false;
    if (this.phase === 'selected' && hands[0] && hit([mouth], hands[0], true) >= 0) return this.eat(t);
    const pick = (h: Hand) => hit(food, h, !!pointer, this.eaten);
    const available = pointer ? hands : this.gate.allow(t, hands, (h) => pick(h) >= 0);
    for (const h of available) {
      const i = pick(h);
      if (i < 0) continue;
      this.owner = h.id;
      this.origin = palm(h);
      this.object = food[i];
      this.moved = false;
      this.index = i;
      this.start('carrying', t);
      break;
    }
    return false;
  }
}
