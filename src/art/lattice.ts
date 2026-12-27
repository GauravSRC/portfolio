// Orthographic projection of an illustrative body-centered lattice.
type Point = [number, number, number];
const positions = [-1, 0, 1];
const centers = [-0.5, 0.5];
const axes: Point[] = [[1,0,0], [0,1,0], [0,0,1]];
const shift = (a: Point, b: Point, k: number): Point =>
  [a[0]+b[0]*k, a[1]+b[1]*k, a[2]+b[2]*k];
const project = ([x,y,z]: Point) => {
  const across = x * .826 - y * .564;
  const depth = x * .564 + y * .826;
  return [260 + 113 * across + z * 8, 212 + 48 * depth - z * 104, depth * .91 + z * .42];
};
const layers: { depth: number; markup: string }[] = [];
const xy = (p: Point) => project(p).slice(0,2).map(v=>v.toFixed(1)).join(' ');

function bond(a: Point, b: Point, diagonal = false) {
  const depth = (project(a)[2]+project(b)[2])/2;
  const opacity = (diagonal ? .38 : .72) + depth * .12;
  layers.push({depth,markup: `<path d="M${xy(a)} L${xy(b)}" stroke="${diagonal?'#b9d7d0':'#a4e1c6'}" stroke-opacity="${opacity.toFixed(2)}" stroke-width="${diagonal?1:1.65}"/>`});
}

function node(p: Point, inner = false) {
  const depth = project(p)[2];
  const radius = (inner?9.5:14.2) + 1.6 * depth;
  layers.push({depth, markup: `<g transform="translate(${xy(p)}) scale(${(radius/16).toFixed(2)})" opacity="${Math.min(1,.92+depth*.15).toFixed(2)}"><use href="#${inner?'silver':'jade'}"/></g>`});
}

let guides = '';
for (const x of positions) for (const y of positions) for (const z of positions) {
  const p: Point = [x,y,z];
  node(p);
  axes.forEach((axis, i) => {
    if(p[i]<1) bond(p,shift(p,axis,1));
    if(p[i]!==0 && x*y*z!==0)
      guides += `M${xy(p)} L${xy(shift(p,axis,p[i]*.5))} `;
  });
}
for (const x of centers) for (const y of centers) for (const z of centers) {
  const p: Point = [x,y,z];
  node(p,true);
  for (const a of centers) for (const b of centers) for (const c of centers) {
    bond(p,shift(p,[a,b,c],1),true);
  }
}

export const lattice = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="430" viewBox="0 0 520 430">
<defs>
  <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".85" fill="#89b0a3"/></pattern>
  <radialGradient id="fade"><stop offset=".42" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
  <mask id="edges"><rect width="520" height="430" fill="url(#fade)"/></mask>
  <radialGradient id="gem" cx=".32" cy=".22" r=".82">
    <stop stop-color="#effff6"/><stop offset=".22" stop-color="#adf1d4"/><stop offset=".5" stop-color="#65b694"/><stop offset=".78" stop-color="#255446"/><stop offset=".9" stop-color="#193c33"/><stop offset="1" stop-color="#83d7ae"/>
  </radialGradient>
  <radialGradient id="metal" cx=".34" cy=".25" r=".78"><stop stop-color="#fff"/><stop offset=".4" stop-color="#dfede7"/><stop offset=".85" stop-color="#506861"/><stop offset="1" stop-color="#c0ddd2"/></radialGradient>
  <g id="jade">
    <circle r="16" fill="url(#gem)" stroke="#aff2da" stroke-width=".75"/>
    <path d="M-12 -6 Q-9 -13 0 -13" stroke="white" stroke-width="1.1" fill="none" opacity=".68"/>
    <path d="M-10 9 Q-2 16 8 10" stroke="#8df3bf" stroke-width=".85" fill="none" opacity=".7"/>
  </g>
  <g id="silver"><circle r="16" fill="url(#metal)" stroke="#e3f9ee" stroke-width=".9"/></g>
</defs>
<rect width="520" height="430" fill="url(#dots)" opacity=".42" mask="url(#edges)"/>
<g fill="none" stroke="#91b5a7">
  <path d="M24 60h12m-6 -6v12 M484 60h12m-6 -6v12 M24 370h12m-6 -6v12 M484 370h12m-6 -6v12" stroke-opacity=".7"/>
  <path d="${guides}" stroke-width=".85" stroke-dasharray="4 5" stroke-opacity=".68"/>
  <path d="M30 215H490M260 6V420" stroke-opacity=".23" stroke-dasharray="2 6"/>
</g>
${layers.sort((a,b)=>a.depth-b.depth).map(e=>e.markup).join('')}
</svg>`;
