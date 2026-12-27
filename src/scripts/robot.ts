const robot = document.querySelector<HTMLElement>('.hero-art')!;
const part = (name: string) => robot.querySelector<SVGGElement>('.' + name)!;
const head = part('bot-head'), body = part('bot-body'), visor = part('visor');
const face = part('expression'), float = part('bot-float'), antenna = part('antenna');
const hand = part('wave-hand'), eyes = part('eyes'), grin = part('grin');
const idleArm = part('rest-arm'), waveArm = part('wave-arm');
const platform = part('traces'), glints = part('glints');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const limit = (n:number) => Math.max(-1, Math.min(n, 1));
const translate = (x: number, y: number) => `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`;
const rotate = (n: number) => `rotate(${n.toFixed(2)}deg)`;

let pointer: {x:number; y:number} | undefined;
let centerX = 0, centerY = 0, radius = 1;
let x = 0, y = 0, pitch = 0, drift = 0;
let frame = 0, previous = 0, prevScroll = scrollY;
let visible = false;
let greeting: Animation | undefined;
let touchTimeout = 0;

function measure() {
  const bounds = robot.getBoundingClientRect();
  centerX = bounds.left + bounds.width * .49;
  centerY = bounds.top + bounds.height * .34 + scrollY;
  radius = Math.max(1, bounds.width * .47);
}

// Damped tracking. Only schedule frames while the face is catching up.
function update(now:number) {
  frame = 0;
  if (!visible || reduced.matches) return;
  const dt = Math.min(40, now - previous || 16);
  previous = now;
  const scroll = scrollY;
  const delta = limit((scroll - prevScroll) / 64);
  prevScroll = scroll;
  const targetX = pointer ? limit((pointer.x - centerX) / radius) : 0;
  const targetY = pointer ? limit((pointer.y + scroll - centerY) / radius) : 0;
  const targetPitch = limit((scroll - Math.max(0, centerY - innerHeight * .62)) / radius);
  const ease = 1 - Math.exp(-dt/78);
  x += (targetX - x) * ease;
  y += (targetY - y) * ease;
  drift = limit(drift * Math.exp(-dt/112) + delta * .51);
  pitch += (targetPitch - pitch) * ease;

  head.style.transform = translate(9*x, 5*y + 7*pitch) + rotate(-5 + 8*x + 4*drift + 5*pitch);
  visor.style.transform = translate(7*x, 4*y + 3*pitch);
  face.style.transform = translate(15*x, 9*y + 5*pitch);
  antenna.style.transform = rotate(-12*drift - x*5);
  body.style.transform = rotate(3.5*x - 4*drift);
  float.style.transform = translate(3*x, 4*y - 11*drift - 9*pitch);
  platform.style.transform = `scale(${1 - .08*pitch - .06*drift})`;
  idleArm.style.transform = rotate(7*x + 14*drift);
  waveArm.style.transform = rotate(5*y + 14*pitch - 8*drift);
  glints.style.transform = translate(-10*x, -6*y - 8*pitch) + rotate(6*pitch);
  if (Math.abs(x-targetX) + Math.abs(y-targetY) + Math.abs(pitch-targetPitch) + Math.abs(drift) > .002) wake();
}
function wake() {
  if (visible && !reduced.matches && !frame) frame = requestAnimationFrame(update);
}

function greet() {
  if (!visible || reduced.matches || greeting?.playState === 'running') return;
  greeting = hand.animate([-1,-23,10,-20,9,0].map(deg => ({transform:rotate(deg)})),
    {duration:900,easing:'ease-in-out'});
  eyes.animate([{transform:'scaleY(1)'},{transform:'scaleY(.09)'},{transform:'scaleY(1)'}],
    {delay:210,duration:160});
  grin.animate([{transform:'scale(1)'},{transform:'scale(1.27,1.1)'},{transform:'scale(1)'}],
    {duration:870,easing:'ease-out'});
}
function track(event: PointerEvent) {
  if (!visible || reduced.matches) return;
  pointer = {x:event.clientX,y:event.clientY};
  wake();
}
function rest() { pointer = undefined; wake(); }
function reset() {
  if (!reduced.matches) { measure(); wake(); return }
  cancelAnimationFrame(frame);
  frame = x = y = drift = pitch = 0;
  pointer = undefined;
  robot.getAnimations({subtree:true}).forEach(a=>a.cancel());
  robot.querySelectorAll('g').forEach(g=>g.style.removeProperty('transform'));
}
let firstAppearance = true;
new IntersectionObserver(([entry])=>{
  visible = entry.isIntersecting;
  if (visible) {
    measure();
    prevScroll = scrollY;
    wake();
    if (firstAppearance) greet();
    firstAppearance = false;
  } else rest();
}).observe(robot);
new ResizeObserver(measure).observe(robot);
window.addEventListener('resize',()=>{measure();wake()});
window.addEventListener('scroll',wake,{passive:true});
window.addEventListener('pointermove',track,{passive:true});
document.documentElement.addEventListener('pointerleave',rest);
window.addEventListener('blur',rest);
robot.addEventListener('pointerenter',greet);
robot.addEventListener('pointerdown',event=>{
  track(event);
  greet();
  clearTimeout(touchTimeout);
  if (event.pointerType !== 'mouse') touchTimeout = window.setTimeout(rest,1100);
});
reduced.addEventListener('change',reset);
export {};
