// Abstract project covers. These shapes use no experimental data.
const fixed = (n: number) => n.toFixed(1);
const series = (length: number, fn: (i:number)=>string) => Array.from({length},(_,i)=>fn(i)).join('');
const {sin, cos, exp, abs, pow} = Math;
function spectrum() {
  const peaks = [[132,88],[174,45],[223,124],[297,62],[368,158],[397,78],[480,111],[543,57],[586,70],[627,121],[699,48]];
  return series(6, i=>{
    const d = series(250,n=>{
      const x = n*3 + 15;
      const height = peaks.reduce((s,[pos,h])=>s+h*exp(-abs(x-pos)*.15),0);
      const y = (height + 1 + 34 * pow(abs(sin(n*137+i*.23)),9)*abs(cos(n*65))) * (1-i*.086);
      return `M${x} 0v-${fixed(y)}`;
    });
    return `<g transform="translate(${48-i*18} ${168+i*12})" stroke="url(#line)" stroke-width="1.8" opacity="${i===0?1:.45-i*.06}"><path d="${d}"/><path d="M0 0H780" stroke-width="1"/></g>`;
  }) + '<g fill="#c4ffe3"><circle cx="417" cy="29" r="3.2"/><circle cx="270" cy="60" r="3"/><circle cx="528" cy="57" r="3"/></g>';
}

function crystal() {
  let pieces = '';
  for(let z=-3;z<4;z++) for(let x=-3;x<4;x++) for(let y=-3;y<4;y++){
    const edge = x*x+y*y+z*z;
    if(edge>17 || (x>0 && y>0 && z>0) || (edge>12 && sin(x*6+y*3+z*7)>.3))continue;
    const v = .28 + .52*abs(sin(1.92*x+2.3*y-1.6*z));
    const level = v*(.76+.04*(x+y+z));
    pieces+=`<use href="#voxel" x="${390+(x-y)*26}" y="${112+(x+y)*12-z*28}" opacity="${fixed(level)}"/>`;
  }
  return `<defs><g id="voxel" stroke="#d4e8fa" stroke-width=".8" stroke-linejoin="round">
    <path d="M-24 0l24 -11 24 11 -24 11Z" fill="#bddcf6"/>
    <path d="M-24 0v26l24 11v-26Z" fill="#6398c1"/>
    <path d="M24 0v26l-24 11v-26Z" fill="#275272"/>
    </g></defs>
    <g fill="none" stroke="#a0d2fc" stroke-width=".9" opacity=".38" stroke-dasharray="4 6">
    ${series(13,i=>`<path d="M0 ${i*38-280}l800 370 M0 ${i*38+50}l800 -370"/>`)}</g>${pieces}`;
}

function thermal() {
  return series(38,i=>{
    const path=series(118,j=>{
      const a=j*Math.PI/58;
      const r=(15+i*8)*(1+.14*sin(a*3+i*.07)+.055*cos(a*7)+.035*sin(a*11+i*.1));
      return (j?'L':'M')+fixed(r*1.6*cos(a)+400)+' '+fixed(r*.74*sin(a)+110);
    });
    return `<path d="${path}" fill="none" stroke="#f3bf8d" opacity="${i%5===0?.82:.39}"/>`;
  })+'<path d="M324 66v-17h20m113 0h19v17m0 85v18h-19m-113 0h-20v-18M389 110h22m-11 -11v22" stroke="#ffdebf" fill="none" stroke-width="2.5"/>';
}

function voice() {
  return series(32,i=>{
    const path=series(156,j=>{
      const x=j*5;
      const amp=87*exp(-pow((x-400)/220,2));
      const v=amp*sin(.025*x+i*.14)*cos(x*.009-i*.021);
      return (j?'L':'M')+x+' '+fixed(106+v+(i-16)*1.43);
    });
    return `<path d="${path}" fill="none" stroke="url(#line)" opacity=".69" stroke-width="1.35"/>`;
  });
}
const designs = {
  casanovo: [spectrum, '#92f6cc', '#193e36'],
  'crystal-structures': [crystal, '#c6e4fb', '#1d3448'],
  'falcon-ir': [thermal, '#f6c391', '#432f22'],
  kahiye: [voice, '#afe8f0', '#163740']
} as const;

export const covers = Object.entries(designs).map(([id,[draw,ink,tint]])=>({
  id, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="780" height="220" viewBox="0 0 780 220">
    <defs>
      <linearGradient id="line"><stop stop-color="${ink}" stop-opacity="0"/><stop offset=".28" stop-color="${ink}"/><stop offset=".7" stop-color="${ink}"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></linearGradient>
      <radialGradient id="bg" r=".69"><stop stop-color="${tint}"/><stop offset="1" stop-color="#101516"/></radialGradient>
      <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M0 32V0H32" stroke="${ink}" opacity=".14" fill="none"/><circle r="1.4" opacity=".45" fill="${ink}"/></pattern>
    </defs>
    <rect width="780" height="220" fill="url(#bg)"/>
    <rect width="780" height="220" fill="url(#grid)"/>${draw()}</svg>`
}));
