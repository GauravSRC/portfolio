const toolbar = document.querySelector<HTMLElement>('.toolbar')!;
const buttons = [...toolbar.querySelectorAll('button')];
const input = toolbar.querySelector('input')!;
const indicator = toolbar.querySelector<HTMLElement>('.indicator')!;
const entries = [...document.querySelectorAll<HTMLElement>('[data-index]')];
const empty = document.querySelector<HTMLElement>('.empty')!;
const count = document.querySelector('.result-count')!;
let selected = buttons[0];

function placeIndicator() {
  indicator.style.width = selected.offsetWidth + 'px';
  indicator.style.transform = `translate(${selected.offsetLeft}px, ${selected.offsetTop}px)`;
}
function filter() {
  const terms = input.value.toLowerCase().trim().split(/\s+/);
  let matches = 0;
  for (const entry of entries) {
    entry.hidden = (selected !== buttons[0] && selected.textContent !== entry.dataset.category)
      || terms.some(term=>!entry.dataset.index!.includes(term));
    if (!entry.hidden) matches++;
  }
  count.textContent = `${matches} ${matches===1?'project':'projects'}`;
  empty.hidden = matches !== 0;
}
function select(button: HTMLButtonElement) {
  selected.setAttribute('aria-pressed','false');
  selected = button;
  selected.setAttribute('aria-pressed','true');
  placeIndicator();
  filter();
}
toolbar.hidden = false;
buttons.forEach(button=>button.onclick = ()=>select(button));
input.oninput = filter;
empty.querySelector('button')!.onclick = () => {
  input.value = '';
  select(buttons[0]);
  input.focus();
};
new ResizeObserver(placeIndicator).observe(toolbar.querySelector('.filters')!);
document.fonts.ready.then(placeIndicator);
window.addEventListener('pageshow', filter);
placeIndicator();
export {};
