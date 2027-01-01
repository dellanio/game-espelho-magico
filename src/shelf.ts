import type { Mirror } from './game/preview';
import { illustration } from './game/scene';

const groups: Record<string, string[][]> = {
  classicos: [
    ['encaixe', 'Encaixe'],
    ['nevoa', 'Névoa'],
    ['cesta', 'Cesta'],
    ['sons', 'Sons no ar'],
    ['vez', 'Minha vez', 'Minha vez, sua vez'],
    ['bolhas', 'Bolhas'],
    ['imitar', 'Imitar'],
  ],
  natureza: [
    ['borboletas', 'Borboletas'],
    ['pintura', 'Pintura', 'Pintura Mágica'],
    ['jardim', 'Jardim', 'Jardim Encantado'],
    ['aquario', 'Aquário', 'Aquário Mágico'],
    ['alimentar', 'Alimentar', 'Alimente o Bichinho'],
  ],
  casa: [
    ['coelhos', 'Coelhinhos', 'Coelhinhos Escondidos'],
    ['bichinho', 'Gatinho', 'Meu Bichinho Virtual'],
  ],
};

export function shelf(mirror: Mirror) {
  const row = document.querySelector<HTMLElement>('.choices')!;
  const prev = document.querySelector<HTMLButtonElement>('#prev')!;
  const next = document.querySelector<HTMLButtonElement>('#next')!;
  const buttons = document.querySelectorAll<HTMLButtonElement>('#groups button');
  const selected: Record<string, string> = {};
  let choices: HTMLInputElement[] = [];
  function arrows() {
    prev.style.visibility = row.scrollLeft > 1 ? 'visible' : 'hidden';
    next.style.visibility = row.scrollLeft + row.clientWidth < row.scrollWidth - 1 ? 'visible' : 'hidden';
  }
  function reveal() {
    const choice = choices.find((input) => input.checked);
    if (!choice) return;
    const card = choice.getBoundingClientRect(),
      strip = row.getBoundingClientRect();
    if (card.left < strip.left || card.right > strip.right)
      choice.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    arrows();
  }
  function open(button: HTMLButtonElement) {
    const group = button.dataset.group!;
    for (const tab of buttons) tab.setAttribute('aria-pressed', String(tab === button));
    row.dataset.category = group;
    row.replaceChildren();
    choices = groups[group].map(([value, short, full]) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'game';
      input.value = value;
      input.checked = value === (selected[group] ?? groups[group][0][0]);
      if (full) {
        input.setAttribute('aria-label', full);
        label.title = full;
      }
      const img = document.createElement('img');
      img.src = illustration(value);
      img.alt = '';
      label.append(input, img);
      if (full && group !== 'classicos') {
        const compact = document.createElement('span');
        compact.className = 'short-name';
        compact.textContent = short;
        const title = document.createElement('span');
        title.className = 'full-name';
        title.textContent = full;
        label.append(compact, title);
      } else label.append(short);
      row.append(label);
      input.onchange = () => {
        selected[group] = value;
        mirror.select(value);
        reveal();
      };
      if (input.checked) mirror.select(value);
      return input;
    });
    reveal();
  }
  for (const button of buttons) button.onclick = () => open(button);
  open(buttons[0]);
  new ResizeObserver(reveal).observe(row);
  row.addEventListener('scroll', arrows);
  row.addEventListener('scrollend', () => {
    const bounds = row.getBoundingClientRect();
    if (!bounds.width) return;
    const card = choices.find((input) => input.checked)!.getBoundingClientRect();
    if (card.right < bounds.left + 2 || card.left > bounds.right - 2) {
      const visible = choices.filter((c) => {
        const x = c.getBoundingClientRect();
        return x.left >= bounds.left - 1 && x.right <= bounds.right + 1;
      });
      (card.left < bounds.left ? visible[0] : visible.at(-1))?.click();
    }
  });
  for (const [button, step] of [
    [prev, -1],
    [next, 1],
  ] as const) {
    button.onclick = () => {
      const edge = row.getBoundingClientRect();
      const target = (step === 1 ? choices : choices.slice().reverse()).find((c) =>
        step === 1
          ? c.getBoundingClientRect().right > edge.right + 1
          : c.getBoundingClientRect().left < edge.left - 1,
      );
      target?.click();
      target?.focus({ preventScroll: true });
    };
  }
}
