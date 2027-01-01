import { fresh, type View } from './game/space';
import './style.css';
import './home.css';
import { shelf } from './shelf';
import { Butterflies, Painting } from './game/nature';
import { Room } from './game/room';
import { Camera, chooseCamera, type CameraProblem } from './camera/camera';
import { FramePacer } from './core/pacer';
import type { Hand } from './core/types';
import { fakeHand } from './dev/fakeHand';
import { startRound, type Round } from './game/round';
import type { PointerAction } from './game/shapes';
import { palm } from './game/imitate';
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
let round: Round;
let session = new Session();
let alarm = 0;
const time = () => session.motion(performance.now());
const farewell = element<HTMLImageElement>('#farewell');
farewell.src = illustration('bye');
const quickDemo = element('#quick-demo');
const place = element<HTMLButtonElement>('#place');
const placeInfo = element('#place-info');
const mirror = new Mirror(element('#mirror'), element<HTMLButtonElement>('#preview-toggle'));
function syncMirror() {
  mirror.update(state === 'home', dialog.open, pace.value === 'slow');
}
shelf(mirror);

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
  ended: ['Parabéns!', 'A câmera está desligada.', 'Voltar ao início'],
};

function show(next: State, problem?: CameraProblem) {
  state = next;
  document.body.dataset.state = state;
  syncMirror();
  const playing = state === 'playing';
  element('#home').hidden = state !== 'home';
  element('.scene').hidden = !playing;
  pause.hidden = element('#stop').hidden = !playing;
  element('#guide').hidden = !playing || !round.controls;
  place.hidden = !playing || !(round.game instanceof Room) || round.game.phase === 'farewell';
  if (playing && round.game instanceof Room) syncPosition(round.game);
  else {
    placeInfo.hidden = true;
    canvas.removeAttribute('aria-describedby');
  }
  element('#again').hidden = state !== 'ended';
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

function measure(): View {
  const hidden = goodbye.hidden;
  goodbye.style.visibility = 'hidden';
  goodbye.hidden = false;
  const blocked = Array.from(
    document.querySelectorAll<HTMLElement>('#pause,#stop,#sound,#settings,#guide,#mode,#goodbye,#place'),
  )
    .filter((e) => !e.hidden)
    .map((e) => e.getBoundingClientRect());
  goodbye.hidden = hidden;
  goodbye.style.removeProperty('visibility');
  return { ...dimensions(), blocked };
}
function playStep(t: number, pointer: PointerAction = 'idle') {
  const result = round.game.step(t, hands, simulation.checked ? pointer : undefined);
  if (result === true) sound.pop();
  else if (result) sound.play(result);
  if (round.measured) element('#guide').hidden = !round.controls;
  if (round.game instanceof Room && round.game.phase === 'farewell') place.hidden = true;
}
function frame(now: number) {
  if (state !== 'playing') return;
  if (pacer.shouldDraw(now)) {
    // Não manter uma patinha congelada se a câmera parar de devolver quadros.
    if ((round.palm || round.measured) && !simulation.checked && hands.length && !fresh(lastHandsAt, now)) {
      hands = [];
      if (round.palm && !round.measured) round.game.resetView(dimensions(), centered.checked, time());
    }
    const t = time();
    playStep(t);
    if (round.game.finished) {
      interrupt('ended');
      return;
    }
    draw(round, {
      ctx,
      now: t,
      reduced: systemMotion.matches || reduce.checked,
      pointer: simulation.checked ? hands[0] : undefined,
      paws: paws.checked ? hands : [],
    });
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
  if (round.measured) round.game.resetView(measure(), centered.checked, time(), true);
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
  if (round.palm) round.game.releasePointer?.();
  hands = [];
  smoother.reset();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function interrupt(next: 'paused' | 'ended' | 'error', problem?: CameraProblem) {
  if (state === 'playing') {
    session.pause(performance.now());
    round.game.pause?.(time());
  }
  release();
  if (next === 'ended') round.game.dispose?.();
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
  if (state === 'home' || state === 'ended') {
    session = new Session();
    session.configure(Number(duration.value));
    delete canvas.dataset.cue;
    const mode = element<HTMLInputElement>('[name="game"]:checked').value;
    round = startRound(mode, dimensions(), centered.checked);
    document.body.classList.toggle('measured', round.measured);
    document.body.classList.toggle('in-room', round.game instanceof Room);
    document.body.classList.toggle(
      'in-garden',
      ['borboletas', 'pintura', 'jardim', 'alimentar'].includes(mode),
    );
    canvas.setAttribute('aria-label', round.label);
  } else round.game.resetView(dimensions(), centered.checked, time());
  layout();
  pacer = new FramePacer();
  sound.unlock();
  show('loading');
  if (simulation.checked) {
    round.game.releasePointer?.();
    playing();
    return;
  }
  try {
    const current = new HandTracker(video, delegate, !!round.game.crowded);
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
        if (result.hands.length) round.game.resetView(dimensions(), centered.checked, time());
        playing();
      }
      // Quadros sem mãos também confirmam que o motor segue respondendo.
      clearTimeout(timeout);
      timeout = window.setTimeout(trackingError, 6000);
      const size = { width: video.videoWidth, height: video.videoHeight };
      lastHandsAt = performance.now();
      round.game.crowded?.(!!result.crowded);
      hands = smoother.update(result.hands, result.time, size, dimensions()).hands;
      if (round.palm || round.measured) playStep(time());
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
  if (state === 'playing') round.game.cancelNotes?.();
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
element('#again').onclick = start.onclick = begin;
element('#change').onclick = () => {
  round.game.dispose?.();
  show('home');
};
element('#repeat').onclick = () => {
  round.game.repeat?.(time());
};
element('#advance').onclick = () => {
  round.game.advance?.(time());
};
tryDemo.onclick = () => {
  simulation.checked = true;
  mode();
  begin();
};
action.onclick = () => (state === 'ended' ? show('home') : begin());
pause.onclick = () => interrupt('paused');
finish.onclick = element('#stop').onclick = () => interrupt('ended');

function syncPosition(room: Room, overlap = false) {
  const active = room.marking >= 0;
  placeInfo.hidden = !active;
  place.setAttribute('aria-pressed', String(active));
  place.title = active ? 'Cancelar posicionamento' : 'Posicionar na sala';
  place.setAttribute('aria-label', place.title);
  if (!active) canvas.removeAttribute('aria-describedby');
  if (active) {
    const target = room.spots.length === 1 ? 'o gatinho' : 'o coelho ' + (room.marking + 1) + ' de 3';
    placeInfo.textContent = overlap
      ? 'Escolha um lugar mais afastado.'
      : 'Toque para colocar ' + target + '.';
  }
}
function setLocation(room: Room, x: number, y: number) {
  const previous = room.marking;
  room.mark({ x, y });
  syncPosition(room, previous === room.marking);
}
place.onclick = () => {
  const room = round.game;
  if (state !== 'playing' || !(room instanceof Room)) return;
  if (room.marking >= 0) room.pause();
  else room.beginLayout();
  hands = [];
  syncPosition(room);
  if (room.marking >= 0) {
    canvas.tabIndex = -1;
    canvas.setAttribute('aria-describedby', 'place-info place-keys');
    canvas.focus();
  }
};

document.addEventListener('keydown', (event) => {
  if (dialog.open) return;
  const room = round?.game;
  if (state === 'playing' && room instanceof Room && room.marking >= 0 && document.activeElement === canvas) {
    const delta: Record<string, [number, number]> = {
      ArrowUp: [0, -18],
      ArrowDown: [0, 18],
      ArrowLeft: [-18, 0],
      ArrowRight: [18, 0],
    };
    if (delta[event.key]) {
      event.preventDefault();
      room.moveCursor(...delta[event.key]);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setLocation(room, room.cursor.x, room.cursor.y);
    }
  }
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
  round.game.resetView(round.measured ? measure() : dimensions(), centered.checked, time());
  if (round.game instanceof Room) syncPosition(round.game);
});

function pointer(event: PointerEvent) {
  if (state !== 'playing' || !simulation.checked) return;
  const hand = fakeHand({
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    size: Math.min(88, innerWidth * 0.12, innerHeight * 0.14),
  });
  // A palma, em vez da ponta do indicador, acompanha o toque nas brincadeiras com a palma centralizada.
  if (round.palm) {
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
  if (state === 'playing' && round.game instanceof Room && round.game.marking >= 0) {
    round.game.aim({ x: event.clientX, y: event.clientY });
    return;
  }
  if (state === 'playing' && !simulation.checked && round.game instanceof Butterflies) {
    round.game.pointAt(event.clientX, event.clientY, time());
  }
  pointer(event);
  if (state === 'playing' && simulation.checked && (round.palm || round.measured)) playStep(time(), 'move');
};
canvas.onpointerdown = (event) => {
  if (!event.isPrimary) return;
  if (state === 'playing' && round.game instanceof Room && round.game.marking >= 0) {
    setLocation(round.game, event.clientX, event.clientY);
    return;
  }
  if (state !== 'playing') return;
  if (!simulation.checked) {
    const game = round.game;
    if (game instanceof Painting) game.selectTool(event.clientX, event.clientY, time());
    if (game instanceof Butterflies) game.pointAt(event.clientX, event.clientY, time());
    return;
  }
  pointer(event);
  if (round.game.endDrag) canvas.setPointerCapture(event.pointerId);
  // Um toque curto pode começar e terminar entre dois desenhos.
  playStep(time(), 'down');
};
canvas.onpointerleave = canvas.onpointercancel = (event) => {
  if (!event.isPrimary) return;
  if (simulation.checked) {
    hands = [];
    if (round.palm || round.measured) round.game.releasePointer?.();
  }
};
canvas.onpointerup = (event) => {
  if (!event.isPrimary) return;
  if (!simulation.checked || state !== 'playing') return;
  if (round.game.endDrag) {
    pointer(event);
    playStep(time(), 'move');
    round.game.endDrag();
  }
  if (event.pointerType === 'mouse') return;
  hands = [];
  round.game.releasePointer?.();
};
