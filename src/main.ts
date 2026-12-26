import './style.css';
import './home.css';
import { Camera, chooseCamera, type CameraProblem } from './camera/camera';
import { FramePacer } from './core/pacer';
import type { Hand } from './core/types';
import { fakeHand } from './dev/fakeHand';
import { BubbleGame } from './game/bubbles';
import { Look } from './game/look';
import { Imitate, palm, instructions } from './game/imitate';
import { draw, illustration } from './game/scene';
import { Mirror } from './game/preview';
import { Session } from './game/session';
import { BubbleSound } from './game/sound';
import { HandSmoother } from './tracking/handSmoother';
import type { Delegate } from './tracking/protocol';
import { HandTracker } from './tracking/tracker';

type State = 'home' | 'loading' | 'playing' | 'paused' | 'error' | 'ended';
type PanelState = Exclude<State, 'home' | 'playing'>;

function element<T extends HTMLElement = HTMLElement>(selector: string): T {
  return document.querySelector<T>(selector)!;
}
const video = element<HTMLVideoElement>('video');
const canvas = element<HTMLCanvasElement>('.scene canvas');
const ctx = canvas.getContext('2d')!;
const dialog = element<HTMLDialogElement>('dialog');
const settings = element('#settings');
const paws = element<HTMLInputElement>('#paws');
const centered = element<HTMLInputElement>('#center');
const reduce = element<HTMLInputElement>('#reduce');
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
const simulation = element<HTMLInputElement>('#simulate');
const volume = element<HTMLInputElement>('#volume');
const palette = element<HTMLSelectElement>('#colors');
const pace = element<HTMLSelectElement>('#pace');
const duration = element<HTMLSelectElement>('#duration');
const goodbye = element('#goodbye');
const sound = new BubbleSound();
const mute = element('#sound');
const finish = element('#finish');
const tryDemo = element('#try-demo');
const action = element('#action');
const start = element('#start');
const pause = element('#pause');
const dimensions = () => ({ width: innerWidth, height: innerHeight });

let state: State = 'home';
let game: BubbleGame | Imitate | Look;
let session = new Session();
let alarm = 0;
const time = () => session.motion(performance.now());
const farewell = element<HTMLImageElement>('#farewell');
farewell.src = illustration('bye');
const quickDemo = element('#quick-demo');
const choices = document.querySelectorAll<HTMLInputElement>('[name="game"]');
const mirror = new Mirror(element('#mirror'), element<HTMLButtonElement>('#preview-toggle'));
function syncMirror() {
  mirror.update(state === 'home', dialog.open, pace.value === 'slow');
}
for (const choice of choices) {
  choice.nextElementSibling!.setAttribute('src', illustration(choice.value));
  choice.onchange = () => mirror.select(choice.value);
  if (choice.checked) mirror.select(choice.value);
}
let hands: Hand[] = [];
let lastHandsAt = 0;
let camera: Camera | undefined;
let tracker: HandTracker | undefined;
let delegate: Delegate = 'GPU';
let pacer: FramePacer;
let animation = 0;
let timeout = 0;
const smoother = new HandSmoother();

const panels: Record<PanelState, [string, string, string]> = {
  loading: ['Só um instante', 'Preparando o espelho…', ''],
  paused: ['Pausa', 'A câmera está desligada.', 'Continuar'],
  error: ['Não foi possível iniciar', 'Confira a câmera e tente novamente.', 'Tentar de novo'],
  ended: ['Até logo!', 'A câmera está desligada.', 'Voltar ao início'],
};

function show(next: State, problem?: CameraProblem) {
  state = next;
  document.body.dataset.state = state;
  syncMirror();
  const playing = state === 'playing';
  element('#home').hidden = state !== 'home';
  element('.scene').hidden = !playing;
  pause.hidden = element('#stop').hidden = !playing;
  element('#guide').hidden = !playing || game instanceof BubbleGame;
  farewell.hidden = state !== 'ended';
  element('#change').hidden = state !== 'paused';
  element('#mode').hidden = !playing || !simulation.checked;
  video.hidden = simulation.checked;
  element('#simulate-option').hidden = state !== 'home';
  settings.hidden = state === 'loading';
  tryDemo.hidden = state !== 'error';
  const panel = element('#notice');
  if (state === 'home' || state === 'playing') {
    panel.hidden = true;
    (playing ? pause : start).focus({ preventScroll: true });
    return;
  }
  panel.hidden = false;
  const [title, detail, label] = panels[state];
  element('#message').textContent = problem?.title ?? title;
  element('#detail').textContent = problem?.help ?? detail;
  action.hidden = !label;
  element('#action span').textContent = label;
  finish.hidden = state === 'ended';
  (label ? action : finish).focus({ preventScroll: true });
}

function layout() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(innerWidth * ratio);
  canvas.height = Math.round(innerHeight * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  hands = [];
  smoother.reset();
}

function frame(now: number) {
  if (state !== 'playing') return;
  if (pacer.shouldDraw(now)) {
    // Não manter uma patinha congelada se a câmera parar de devolver quadros.
    if (game instanceof Imitate && !simulation.checked && hands.length && now - lastHandsAt > 500) {
      hands = [];
      game.resetView();
    }
    const t = time();
    if (game.step(t, hands)) sound.pop();
    draw(
      ctx,
      game,
      t,
      systemMotion.matches || reduce.checked,
      simulation.checked ? hands[0] : undefined,
      paws.checked ? hands : [],
    );
  }
  animation = requestAnimationFrame(frame);
}

function schedule() {
  clearTimeout(alarm);
  if (state !== 'playing') return;
  const now = performance.now();
  const remaining = session.remaining(now);
  if (remaining <= 0) {
    interrupt('ended');
    return;
  }
  goodbye.hidden = !session.warning(now);
  if (Number.isFinite(remaining)) {
    alarm = window.setTimeout(schedule, Math.ceil(remaining - (goodbye.hidden ? 15000 : 0)));
  }
}

element('#extend').onclick = () => {
  if (state !== 'playing' || !session.warning(performance.now())) return;
  session.extend();
  schedule();
  pause.focus();
};

function playing() {
  clearTimeout(timeout);
  session.resume(performance.now(), pace.value === 'slow');
  show('playing');
  schedule();
  animation = requestAnimationFrame(frame);
}

function release() {
  clearTimeout(alarm);
  goodbye.hidden = true;
  cancelAnimationFrame(animation);
  clearTimeout(timeout);
  tracker?.stop();
  tracker = undefined;
  camera?.stop();
  camera = undefined;
  sound.close();
  if (game instanceof Imitate) game.resetView();
  hands = [];
  smoother.reset();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function interrupt(next: 'paused' | 'ended' | 'error', problem?: CameraProblem) {
  if (state === 'playing') session.pause(performance.now());
  release();
  show(next, problem);
}

function trackingError() {
  if (tracker?.delegate === 'GPU') delegate = 'CPU';
  interrupt('error', {
    title: state === 'playing' ? 'O espelho parou' : 'O espelho não abriu',
    help: 'Confira se o modelo da mão está disponível e tente de novo com o Chrome ou Edge atualizado.',
  });
}

async function openCamera(current: HandTracker) {
  clearTimeout(timeout);
  element('#detail').textContent = 'Permita o uso da câmera. A imagem fica só neste dispositivo.';
  const devices = await navigator.mediaDevices?.enumerateDevices().catch(() => []);
  if (tracker !== current) return;
  const capture = new Camera(video, chooseCamera(devices ?? []));
  camera = capture;
  capture.onProblem = (problem) => {
    if (capture !== camera) return;
    if (problem) interrupt('error', problem);
    else if (state === 'loading') timeout = window.setTimeout(trackingError, 15000);
  };
  await capture.start();
}

function begin() {
  if (state === 'home') {
    session = new Session();
    session.configure(Number(duration.value));
    delete canvas.dataset.cue;
    const mode = element<HTMLInputElement>('[name="game"]:checked').value;
    game =
      mode === 'olhar'
        ? new Look(dimensions())
        : mode === 'imitar'
          ? new Imitate()
          : new BubbleGame(dimensions(), centered.checked);
    canvas.setAttribute(
      'aria-label',
      game instanceof Look
        ? 'Olhar junto. Acompanhe a pata da lontrinha.'
        : game instanceof Imitate
          ? 'Imitar. ' + instructions[game.cue]
          : 'Bolhas. Toque na bolha com qualquer parte da mão.',
    );
  } else game.resetView(dimensions(), centered.checked);
  layout();
  pacer = new FramePacer();
  sound.unlock();
  show('loading');
  if (simulation.checked) {
    if (!(game instanceof Imitate)) game.releasePointer();
    playing();
    return;
  }
  try {
    const current = new HandTracker(video, delegate);
    tracker = current;
    timeout = window.setTimeout(trackingError, 30000);
    current.onReady = () => {
      void openCamera(current);
    };
    current.onError = trackingError;
    current.onResult = (result) => {
      if (!video.videoWidth || !video.videoHeight) return;
      if (state === 'loading') {
        layout();
        if (result.hands.length) game.resetView(dimensions(), centered.checked);
        playing();
      }
      // Quadros sem mãos também confirmam que o motor segue respondendo.
      clearTimeout(timeout);
      timeout = window.setTimeout(trackingError, 6000);
      const size = { width: video.videoWidth, height: video.videoHeight };
      lastHandsAt = performance.now();
      hands = smoother.update(result.hands, result.time, size, dimensions()).hands;
      if (game instanceof Imitate && game.step(time(), hands)) sound.pop();
      pacer.handResult(performance.now(), current.latency);
    };
  } catch {
    trackingError();
  }
}

function syncSound() {
  const level = sound.level;
  volume.value = String(level);
  element('output').textContent = level + '%';
  mute.title = level ? 'Silenciar' : 'Ativar som';
  mute.setAttribute('aria-label', mute.title);
  mute.querySelector('use')!.setAttribute('href', level ? '#speaker' : '#mute');
}
sound.onUnavailable = () => {
  element('#audio-warning').hidden = false;
};
volume.oninput = () => {
  element('output').textContent = volume.value + '%';
};
mute.onclick = () => {
  sound.toggle();
  if (state === 'playing') sound.unlock();
  syncSound();
};

function mode() {
  document.body.classList.toggle('simulated', simulation.checked);
  quickDemo.textContent = simulation.checked ? 'Usar câmera' : 'Usar mouse ou toque';
  element('#privacy').textContent = simulation.checked
    ? 'Sem câmera. Use o mouse ou o toque.'
    : 'A imagem fica só neste dispositivo.';
}
quickDemo.onclick = () => {
  simulation.checked = !simulation.checked;
  mode();
};
simulation.checked = new URLSearchParams(location.search).has('simulado');
mode();

let userReduced = false;
function motion() {
  reduce.disabled = systemMotion.matches;
  reduce.checked = userReduced || systemMotion.matches;
  document.body.classList.toggle('reduced', reduce.checked);
  syncMirror();
}
motion();
reduce.onchange = () => {
  userReduced = reduce.checked;
};
systemMotion.addEventListener('change', motion);

function preferences() {
  return {
    volume: sound.level,
    palette: palette.value,
    pace: pace.value,
    duration: duration.value,
    centered: centered.checked,
    paws: paws.checked,
    reduced: userReduced,
    demo: simulation.checked,
  };
}
let before = preferences();
function loadPreferences(p: ReturnType<typeof preferences>) {
  palette.value = p.palette;
  pace.value = p.pace;
  duration.value = p.duration;
  centered.checked = p.centered;
  paws.checked = p.paws;
  userReduced = p.reduced;
  motion();
  simulation.checked = p.demo;
  volume.value = String(p.volume);
  element('output').textContent = p.volume + '%';
  hint();
}
function hint() {
  element('#hint').hidden = duration.value === '0';
}
duration.onchange = hint;
element('#restore').onclick = () => {
  // O teste sem câmera e o silêncio são decisões explícitas, inclusive ao restaurar.
  loadPreferences({
    volume: volume.valueAsNumber && before.volume ? 10 : 0,
    palette: 'lagoon',
    pace: 'normal',
    duration: '0',
    centered: false,
    paws: true,
    reduced: false,
    demo: simulation.checked,
  });
};
settings.onclick = () => {
  if (state === 'playing') interrupt('paused');
  before = preferences();
  dialog.returnValue = 'apply';
  dialog.showModal();
  syncMirror();
  dialog.scrollTop = 0;
};
dialog.onclose = () => {
  if (dialog.returnValue === 'cancel') loadPreferences(before);
  sound.setLevel(volume.valueAsNumber);
  syncSound();
  document.body.dataset.palette = palette.value;
  motion();
  mode();
  if (state === 'paused' || state === 'error') session.configure(Number(duration.value));
  settings.focus();
};
start.onclick = begin;
element('#change').onclick = () => show('home');
element('#repeat').onclick = () => {
  if (!(game instanceof BubbleGame)) game.repeat(time());
};
element('#advance').onclick = () => {
  if (!(game instanceof BubbleGame)) game.advance(time());
};
tryDemo.onclick = () => {
  simulation.checked = true;
  mode();
  begin();
};
action.onclick = () => (state === 'ended' ? show('home') : begin());
pause.onclick = () => interrupt('paused');
finish.onclick = element('#stop').onclick = () => interrupt('ended');

document.addEventListener('keydown', (event) => {
  if (dialog.open) return;
  if (event.key === 'Escape' && (state === 'playing' || state === 'loading')) interrupt('paused');
});
function suspend() {
  if (state === 'playing' || state === 'loading') interrupt('paused');
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) suspend();
});
window.addEventListener('pagehide', suspend);
window.addEventListener('resize', () => {
  if (state !== 'playing' && state !== 'loading') return;
  layout();
  game.resetView(dimensions(), centered.checked);
});

function pointer(event: PointerEvent) {
  if (state !== 'playing' || !simulation.checked) return;
  const hand = fakeHand({
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    size: Math.min(88, innerWidth * 0.12, innerHeight * 0.14),
  });
  // A palma, em vez da ponta do indicador, acompanha o toque em Imitar.
  if (game instanceof Imitate) {
    const center = palm(hand);
    for (const point of hand.points) {
      point.x += event.clientX - center.x;
      point.y += event.clientY - center.y;
    }
  }
  hands = [hand];
}
canvas.onpointermove = (event) => {
  if (!event.isPrimary) return;
  pointer(event);
  if (state === 'playing' && simulation.checked && game instanceof Imitate && game.step(time(), hands))
    sound.pop();
};
canvas.onpointerdown = (event) => {
  if (!event.isPrimary) return;
  if (!simulation.checked || state !== 'playing') return;
  pointer(event);
  // Um toque curto pode começar e terminar entre dois desenhos.
  if (game.step(time(), hands)) sound.pop();
};
canvas.onpointerleave = canvas.onpointercancel = (event) => {
  if (!event.isPrimary) return;
  if (simulation.checked) {
    hands = [];
    if (game instanceof Imitate) game.resetView();
  }
};
canvas.onpointerup = (event) => {
  if (!event.isPrimary) return;
  if (!simulation.checked || event.pointerType === 'mouse') return;
  hands = [];
  if (game instanceof Imitate) game.resetView();
  if (!(game instanceof Imitate)) game.releasePointer();
};
