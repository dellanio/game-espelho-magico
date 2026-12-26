import { CONFIG } from '../core/config';
import { distance, type Hand, type HandFrame, type Size, type Vec2, type Vec3 } from '../core/types';
import { coverScale, toScreen } from './coords';
import { OneEuroFilter } from './oneEuro';
import type { RawHand } from './protocol';

interface Track {
  id: number;
  lastSeen: number;
  hand: Hand;
  filters: OneEuroFilter[];
  /** Pontos sem filtro do último quadro e a velocidade da mão (px/ms), para prever onde ela estará. */
  raw: Vec3[];
  velocity: Vec2;
}

/** Distância média entre a mão vista agora e onde esta mão deveria estar, em tamanhos de mão. */
function mismatch(points: Vec3[], track: Track, time: number): number {
  const elapsed = time - track.lastSeen;
  const dx = track.velocity.x * elapsed;
  const dy = track.velocity.y * elapsed;
  const total = points.reduce((sum, p, i) => {
    const before = track.raw[i]!;
    return sum + distance(p, { x: before.x + dx, y: before.y + dy });
  }, 0);
  return total / points.length / Math.max(track.hand.size, 1);
}

/** Converte para a tela, suaviza e dá a cada mão um número que não muda de um quadro para o outro. */
export class HandSmoother {
  private tracks: Track[] = [];
  private nextId = 1;

  update(raw: RawHand[], time: number, video: Size, view: Size): HandFrame {
    const depthScale = video.width * coverScale(video, view);
    const incoming = raw.map((hand) => ({
      side: hand.side,
      points: hand.landmarks.map((p): Vec3 => ({ ...toScreen(p, video, view), z: p.z * depthScale })),
    }));
    this.tracks = this.tracks.filter((track) => time - track.lastSeen <= CONFIG.tracking.forgetAfter);

    // O lado informado pelo MediaPipe oscila. A mão inteira e o rumo dela dizem quem é quem, mesmo
    // quando as duas se cruzam e os punhos ficam no mesmo lugar.
    const pairs = incoming
      .flatMap((hand, index) =>
        this.tracks.map((track) => ({ index, track, gap: mismatch(hand.points, track, time) })),
      )
      .filter((pair) => pair.gap <= CONFIG.tracking.maxJump)
      .sort((a, b) => a.gap - b.gap);
    const assigned = new Map<number, Track>();
    const used = new Set<Track>();
    for (const { index, track } of pairs) {
      if (assigned.has(index) || used.has(track)) continue;
      assigned.set(index, track);
      used.add(track);
    }

    // No golpe, a mão borra, some por alguns quadros e reaparece parada, longe de onde o rumo dela
    // apontava. Se sobrou uma mão sem dono e um só rastro recente, são a mesma.
    const { within, jump } = CONFIG.tracking.rescue;
    const lostHands = incoming.map((_, index) => index).filter((index) => !assigned.has(index));
    const lostTracks = this.tracks.filter((track) => !used.has(track) && track.raw.length && time - track.lastSeen <= within);
    if (lostHands.length === 1 && lostTracks.length === 1) {
      const track = lostTracks[0]!;
      const moved = distance(incoming[lostHands[0]!]!.points[9]!, track.raw[9]!);
      if (moved <= jump * Math.max(track.hand.size, 1)) assigned.set(lostHands[0]!, track);
    }

    const hands = incoming.map((hand, index): Hand => {
      const track = assigned.get(index) ?? this.createTrack(hand.side);
      const points = hand.points.map((point, i): Vec3 => ({
        x: track.filters[i * 3]!.filter(point.x, time),
        y: track.filters[i * 3 + 1]!.filter(point.y, time),
        z: track.filters[i * 3 + 2]!.filter(point.z, time),
      }));
      const elapsed = time - track.lastSeen;
      if (track.raw.length && elapsed > 0) {
        track.velocity = {
          x: (hand.points[9]!.x - track.raw[9]!.x) / elapsed,
          y: (hand.points[9]!.y - track.raw[9]!.y) / elapsed,
        };
      }
      track.raw = hand.points;
      track.lastSeen = time;
      track.hand = { id: track.id, side: track.hand.side, points, raw: hand.points, size: distance(points[0]!, points[9]!) };
      return track.hand;
    });
    return { time, hands };
  }

  reset(): void {
    this.tracks = [];
  }

  private createTrack(side: Hand['side']): Track {
    const id = this.nextId++;
    const track: Track = {
      id,
      lastSeen: 0,
      hand: { id, side, points: [], raw: [], size: 0 },
      filters: Array.from({ length: 63 }, () => new OneEuroFilter()),
      raw: [],
      velocity: { x: 0, y: 0 },
    };
    this.tracks.push(track);
    return track;
  }
}
