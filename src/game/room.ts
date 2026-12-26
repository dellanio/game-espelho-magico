import { distance, type Hand, type Vec2 } from '../core/types';
import { Activity, hit } from './playfield';
import { Gate, type View, type Box } from './space';
import type { PointerAction } from './shapes';

/** Lugares em coordenadas da tela espelhada, só durante esta rodada. */
export abstract class Room extends Activity {
  marking = -1;
  spots: Box[] = [];
  pending: Box[] = [];
  cursor!: Box;
  private anchors?: Vec2[];
  private viewHeight!: number;
  protected gate = new Gate();

  constructor(
    private count: number,
    v: View,
    center: boolean,
  ) {
    super(v, center);
    this.resetView(v, center);
  }
  private location(p: Vec2) {
    const f = this.field;
    const size = this.count === 3 ? f.m * 0.255 : Math.min(f.m * 0.4, f.height * 0.55);
    const box = f.inside(p, size);
    if (this.count === 1) box.y = Math.min(box.y, f.bottom - this.toolSize - 10 - size / 2);
    return box;
  }
  protected get toolSize() {
    return Math.max(46, this.field.m * 0.145);
  }
  private separated(places: Box[], box: Box) {
    return places.every((a) => distance(a, box) >= box.w + 8);
  }
  resetView(v: View, center: boolean) {
    super.resetView(v, center);
    const f = this.field;
    const custom = this.anchors?.map((p) => this.location({ x: p.x * v.width, y: p.y * v.height }));
    if (custom && custom.every((b, i) => this.separated(custom.slice(0, i), b))) {
      this.spots = custom;
    } else if (this.count === 3) {
      this.spots = f.row(3, f.m * 0.255, 0.63);
      this.spots[1].y = f.box(0.5, center ? 0.43 : 0.28, this.spots[1].w).y;
    } else this.spots = [this.location(f.box(0.5, 0.46, 0))];
    this.viewHeight = v.height;
  }
  dispose() {
    this.pause();
    this.spots = [];
    this.anchors = undefined;
    this.cursor = { x: 0, y: 0, w: 0, h: 0 };
  }
  aim(p: Vec2) {
    this.cursor = this.location(p);
  }
  beginLayout() {
    if (this.phase === 'farewell') return;
    this.pause();
    this.marking = 0;
    this.cursor = this.spots[0];
  }
  moveCursor(dx: number, dy: number) {
    this.cursor = this.location({ x: this.cursor.x + dx, y: this.cursor.y + dy });
  }
  mark(p: Vec2) {
    if (this.marking < 0) return;
    this.cursor = this.location(p);
    if (!this.separated(this.pending, this.cursor)) return;
    this.pending.push(this.cursor);
    if (++this.marking < this.count) {
      this.cursor = this.spots[this.marking];
      return;
    }
    this.spots = this.pending;
    this.anchors = this.spots.map(({ x, y }) => ({ x: x / this.field.w, y: y / this.viewHeight }));
    this.pause();
  }
  pause() {
    super.pause();
    this.pending = [];
    this.marking = -1;
    this.gate.reset();
  }
  releasePointer() {
    this.gate.reset(false);
  }
  protected contact(t: number, hands: Hand[], boxes: Box[], pointer?: PointerAction, done?: Set<number>) {
    if (pointer && pointer !== 'down') return -1;
    const find = (h: Hand) => hit(boxes, h, !!pointer, done);
    const active = pointer ? hands : this.gate.allow(t, hands, (h) => find(h) >= 0, true);
    return active.map(find).find((i) => i >= 0) ?? -1;
  }
}

export class Rabbits extends Room {
  found = new Set<number>();
  index = -1;
  get cue() {
    return ['mel', 'nuvem', 'cacau'][this.index];
  }
  constructor(v: View, center: boolean) {
    super(3, v, center);
  }
  step(t: number, hands: Hand[], pointer?: PointerAction) {
    if (this.marking >= 0 || this.ending(t)) return false;
    const i = this.contact(t, hands, this.spots, pointer, this.found);
    if (this.phase === 'found') {
      if (t - this.since < 1050) return false;
      this.start('ready', t);
    }
    if (i < 0) return false;
    this.index = i;
    this.found.add(i);
    this.gate.reset();
    this.start(this.found.size === 3 ? 'farewell' : 'found', t);
    return true;
  }
}

export class Pet extends Room {
  constructor(v: View, center: boolean) {
    super(1, v, center);
  }
  get tools() {
    return this.field.row(3, this.toolSize, 1);
  }
  get cue() {
    return this.phase;
  }
  step(t: number, hands: Hand[], pointer?: PointerAction) {
    if (this.marking >= 0) return false;
    if (this.phase !== 'sleeping' && t - this.since > 2800) this.phase = 'ready';
    const i = this.contact(t, hands, [...this.spots, ...this.tools], pointer);
    if (i === -1 || (this.phase !== 'ready' && t - this.since < 500)) return false;
    // Só outro contato inicia uma ação. Manter a mão parada não repete o som.
    this.gate.reset();
    this.start(['purring', 'eating', 'playing', 'sleeping'][i], t);
    return i !== 3;
  }
}
