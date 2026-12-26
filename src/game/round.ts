import { Turns } from './turns';
import { drawTurns } from './boat-art';
import { Chimes } from './chimes';
import { drawChimes } from './chimes-art';
import { Basket } from './basket';
import { drawBasket } from './basket-art';
import { Fog } from './fog';
import { drawFog } from './fog-art';
import type { Tone } from './sound';
import type { View } from './space';
import type { Hand } from '../core/types';
import { BubbleGame } from './bubbles';
import { Imitate, instructions } from './imitate';
import { Look } from './look';
import { drawBubbles, drawImitate, drawLook } from './scene';

export interface Game {
  phase: string;
  cue?: string;
  readonly finished?: boolean;
  step(now: number, hands: Hand[]): boolean | Tone;
  crowded?(value: boolean): void;
  pause?(now: number): void;
  cancelNotes?(): void;
  resetView(size: View, centered: boolean, now: number): void;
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
    measured: rules.finished !== undefined,
    get controls() {
      return !!rules.repeat && rules.phase !== 'farewell';
    },
    render(frame: Frame) {
      paint(game, frame);
    },
  };
}
export type Round = ReturnType<typeof bind>;

export function startRound(mode: string, size: View, centered: boolean): Round {
  switch (mode) {
    case 'vez':
      return bind(
        new Turns(size, centered),
        'Minha vez, sua vez. Encoste na peça iluminada para montar o barco.',
        drawTurns,
        true,
      );
    case 'sons':
      return bind(
        new Chimes(size, centered),
        'Sons no ar. Toque no caracol, na concha ou na flor.',
        drawChimes,
        true,
      );
    case 'cesta':
      return bind(
        new Basket(size, centered),
        'Cesta. Encoste na figura e leve para a cesta igual.',
        drawBasket,
        true,
      );
    case 'nevoa':
      return bind(new Fog(size, centered), 'Névoa. Passe a mão para descobrir o bichinho.', drawFog);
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
