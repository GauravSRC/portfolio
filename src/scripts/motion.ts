const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const precise = matchMedia('(hover:hover) and (pointer:fine)');
const revealSelector = [
  '.hero-text', '.section-title', '.work-card', '#research h2', '.topics > div',
  '.experience', '.contribution', '.contact > div', '.inner > h1', '.study .lead',
  '.contents', '.prose > h2', '.prose > table', '.prose > figure', '.cv-sheet'
].join(',');
const surfaces = document.querySelectorAll<HTMLElement>('.work-card, .contribution, .experience');
const revealed = new WeakSet<Element>();
const active = new Set<Animation>();
let observer: IntersectionObserver | undefined;

function setup() {
  observer?.disconnect();
  if (reduceMotion.matches) {
    active.forEach(a=>a.cancel());
    active.clear();
    return;
  }
  // Items are visible in the HTML, including if scripting or observation fails.
  observer = new IntersectionObserver(entries=>{
    let order = 0;
    for (const {isIntersecting,target} of entries) {
      if (!isIntersecting) continue;
      observer?.unobserve(target);
      revealed.add(target);
      if (target.matches(':focus-within, :target') || document.hidden) continue;
      const level = target.matches('.work-card, .topics > div, .experience, .contribution');
      const animation = target.animate([
        {opacity:.12, transform:`translateY(${level ? 22 : 13}px)`},
        {opacity:1, transform:'translateY(0)'}
      ],{
        duration:level?470:380, delay:Math.min(3,order++)*55,
        easing:'cubic-bezier(.2,.75,.24,1)', fill:'backwards'
      });
      active.add(animation);
      animation.onfinish = animation.oncancel = ()=>active.delete(animation);
    }
  },{rootMargin:'0px 0px -18px'});
  document.querySelectorAll(revealSelector).forEach(el=>{
    if (!revealed.has(el)) observer?.observe(el);
  });
}

for (const surface of surfaces) {
  let frame = 0;
  surface.addEventListener('pointermove',event=>{
    if (!precise.matches || reduceMotion.matches || frame) return;
    frame = requestAnimationFrame(()=>{
      frame=0;
      const box = surface.getBoundingClientRect();
      const x = event.clientX - box.left, y = event.clientY - box.top;
      surface.style.setProperty('--spot-x', x+'px');
      surface.style.setProperty('--spot-y', y+'px');
      surface.style.setProperty('--pan', ((x / box.width - .5)*-14)+'px');
    });
  },{passive:true});
}
if ('IntersectionObserver' in window && 'animate' in Element.prototype) {
  setup();
  reduceMotion.addEventListener('change',setup);
}
export {};
