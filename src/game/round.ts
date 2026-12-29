import { Aquarium, Butterflies, Feeding, Garden, Painting } from './nature';
import { drawAquarium, drawButterflies, drawFeeding, drawGarden, drawPainting } from './nature-art';
import { Pet, Rabbits } from './room';
import { drawPet, drawRabbits } from './room-art';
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
import { Shapes, type PointerAction } from './shapes';
import { drawShapes } from './shapes-art';
import { drawBubbles, drawImitate } from './scene';

export interface Game {
  phase: string;
  cue?: string;
  readonly finished?: boolean;
  step(now: number, hands: Hand[], pointer?: PointerAction): boolean | Tone;
  endDrag?(): void;
  dispose?(): void;
  crowded?(value: boolean): void;
  pause?(now: number): void;
  cancelNotes?(): void;
  resetView(size: View, centered: boolean, now: number, measuring?: boolean): void;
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
    measured: rules.finished !== undefined || game instanceof BubbleGame,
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
    case 'borboletas':
      return bind(
        new Butterflies(size, centered),
        'Borboletas. Aponte ou toque numa flor para chamar a borboleta da mesma cor.',
        drawButterflies,
        true,
      );
    case 'pintura':
      return bind(
        new Painting(size, centered),
        'Pintura Mágica. Escolha uma tinta e desenhe com a mão.',
        drawPainting,
        true,
      );
    case 'jardim':
      return bind(
        new Garden(size, centered),
        'Jardim Encantado. Regue os três brotos para ver as flores.',
        drawGarden,
        true,
      );
    case 'aquario':
      return bind(
        new Aquarium(size, centered),
        'Aquário Mágico. Guie os peixes e pare a mão para alimentá-los.',
        drawAquarium,
        true,
      );
    case 'alimentar':
      return bind(
        new Feeding(size, centered),
        'Alimente o Bichinho. Leve os alimentos até a boca do coelho.',
        drawFeeding,
        true,
      );
    case 'coelhos':
      return bind(
        new Rabbits(size, centered),
        'Coelhinhos Escondidos. Toque nas orelhas para encontrar os três coelhos.',
        drawRabbits,
        true,
      );
    case 'bichinho':
      return bind(
        new Pet(size, centered),
        'Meu Bichinho Virtual. Faça carinho no gatinho ou escolha a comida, o novelo ou a lua.',
        drawPet,
        true,
      );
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
    case 'encaixe':
      return bind(
        new Shapes(size, centered),
        'Encaixe. Leve o quadrado, o triângulo e o círculo até o contorno igual.',
        drawShapes,
        true,
      );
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
