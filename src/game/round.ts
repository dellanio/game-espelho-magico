import type { Hand, Size } from '../core/types';
import { BubbleGame } from './bubbles';
import { Imitate, instructions } from './imitate';
import { Look } from './look';
import { drawBubbles, drawImitate, drawLook } from './scene';

export interface Game {
  phase: string;
  cue?: string;
  readonly finished?: boolean;
  step(now: number, hands: Hand[]): boolean;
  resetView(size: Size, centered: boolean, now: number): void;
  releasePointer?(): void;
  repeat?(now: number): void;
  advance?(now: number): void;
}

export interface Frame {
  ctx: CanvasRenderingContext2D;
  now: number;
  reduced: boolean;
  pointer?: Hand;
  paws: Hand[];
}

function bind<T extends Game>(game: T, label: string, paint: (g: T, frame: Frame) => void, palm = false) {
  const rules: Game = game;
  return {
    game: rules,
    label,
    palm,
    get controls() {
      return !!rules.repeat && rules.phase !== 'farewell';
    },
    render(frame: Frame) {
      paint(game, frame);
    },
  };
}
export type Round = ReturnType<typeof bind>;

export function startRound(mode: string, size: Size, centered: boolean): Round {
  switch (mode) {
    case 'olhar':
      return bind(new Look(size), 'Olhar junto. Acompanhe a pata da lontrinha.', drawLook);
    case 'imitar':
      return bind(new Imitate(), 'Imitar. ' + instructions.raise, drawImitate, true);
    default:
      return bind(
        new BubbleGame(size, centered),
        'Bolhas. Toque na bolha com qualquer parte da mão.',
        drawBubbles,
      );
  }
}
