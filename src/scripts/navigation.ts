const header = document.querySelector('header')!;
const theme = header.querySelector<HTMLButtonElement>('.theme')!;
const menu = header.querySelector<HTMLButtonElement>('.menu')!;
const nav = header.querySelector('nav')!;
const root = document.documentElement;
const narrow = matchMedia('(max-width: 820px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const isLight = () => root.dataset.theme === 'light';

function updateLabel() {
  theme.setAttribute('aria-label', isLight() ? 'Use dark theme' : 'Use light theme');
}
theme.hidden = false;
updateLabel();
theme.onclick = () => {
  function toggle() {
    root.dataset.theme = isLight() ? 'dark' : 'light';
    updateLabel();
    try { localStorage.setItem('theme', root.dataset.theme) } catch { /* storage disabled */ }
  }
  if (!document.startViewTransition || reduced.matches) return toggle();
  const bounds = theme.getBoundingClientRect();
  root.style.setProperty('--origin', `${bounds.left + bounds.width/2}px ${bounds.top + bounds.height/2}px`);
  document.startViewTransition(toggle);
};

function setMenu(open: boolean, restore = false) {
  menu.hidden = !narrow.matches;
  nav.hidden = narrow.matches && !open;
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  if (open) {
    if (!reduced.matches) nav.animate([
      {transform: 'scale(.97) translateY(-6px)', opacity: 0},
      {transform: 'none', opacity: 1}
    ], {duration: 240, easing: 'ease-out'});
    nav.querySelector('a')?.focus();
  } else if (restore) menu.focus();
}
const opened = () => menu.getAttribute('aria-expanded') === 'true';
menu.onclick = () => setMenu(!opened(), opened());
narrow.addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && opened()) setMenu(false, true);
});
document.addEventListener('click', e => {
  if (opened() && e.target instanceof Node && !menu.contains(e.target)) {
    setMenu(false, !nav.contains(e.target) && nav.contains(document.activeElement));
  }
});
document.addEventListener('focusin', e => {
  if (opened() && e.target instanceof Node && !menu.contains(e.target) && !nav.contains(e.target)) setMenu(false);
});
header.classList.add('enhanced');
setMenu(false);
