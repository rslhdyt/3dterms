// Making and combining shapes
const Lshape = [[0, 0], [3, 0], [3, 1.2], [1.2, 1.2], [1.2, 2.6], [0, 2.6]];

ART.sketch = () => {
  const P = I(115, 40, 15);
  let grid = '';
  for (let k = 0; k <= 5; k++) grid += line(P, [k, 0, 0], [k, 4, 0], 'dk');
  for (let k = 0; k <= 4; k++) grid += line(P, [0, k, 0], [5, k, 0], 'dk');
  const shape = [[1, .8], [4, .8], [4, 2], [2.4, 2], [2.4, 3.2], [1, 3.2]].map(p => [p[0], p[1], 0]);
  const hole = circlePts(3.2, 1.4, .35, 14).map(p => [p[0], p[1], 0]);
  const c = P(1.7, 2.6, 0);
  return svgWrap(grid + poly(P, shape, 'hl') + poly(P, hole, 'fbg') + callout(c[0], c[1], 176, 138, 'profile') +
    note(120, 154, 'a closed 2D outline on a plane'));
};
ART.extrude = () => {
  const A = I(55, 95, 11), B = I(170, 105, 11);
  return svgWrap(poly(A, Lshape.map(p => [p[0], p[1], 0]), 'hl') + arrow(98, 88, 132, 88) +
    prism(B, Lshape, 0, 2.6) + note(55, 150, 'profile') + note(170, 150, 'extruded solid') + note(115, 76, 'distance', 'middle'));
};
const vaseR = t => 14 + 14 * Math.sin(Math.PI * t) * (1 - 0.5 * t) + 6 * t;
ART.revolve = () => {
  const N = 16, Ls = [], Rs = [];
  for (let i = 0; i <= N; i++) { const t = i / N, y = r1(130 - 90 * t); Ls.push([r1(170 - vaseR(t)), y]); Rs.push([r1(170 + vaseR(t)), y]); }
  const body = `M${Ls.map(p => p.join(',')).join(' L')} L${Rs.slice().reverse().map(p => p.join(',')).join(' L')} A${vaseR(0)} ${vaseR(0) / 2} 0 0 1 ${Ls[0][0]},${Ls[0][1]} Z`;
  const prof = `M40,130 L${Ls.map((p, i) => `${r1(40 + vaseR(i / N))},${p[1]}`).join(' L')} L40,40 Z`;
  return svgWrap(`<line class="dk" x1="40" y1="30" x2="40" y2="140"/><path class="hl" d="${prof}"/>` +
    arrow(92, 85, 124, 85) + `<path class="fl" d="${body}"/><ellipse class="ft" cx="170" cy="40" rx="${vaseR(1)}" ry="${vaseR(1) / 2}"/>` +
    note(55, 152, 'profile + axis') + note(170, 152, 'revolved solid'));
};
ART.sweep = () => {
  const d = 'M30,120 C70,120 80,60 120,60 S170,100 210,40';
  return svgWrap(`<path d="${d}" fill="none" style="stroke:var(--stroke)" stroke-width="19"/><path d="${d}" fill="none" style="stroke:var(--fl)" stroke-width="16"/>` +
    `<path d="${d}" class="dash"/><ellipse class="hl" cx="30" cy="120" rx="6" ry="9"/>` +
    callout(30, 120, 56, 148, 'profile') + callout(120, 60, 150, 22, 'path'));
};
ART.loft = () => {
  const P = I(120, 78, 18), c = [1.5, 1.5], r = .9, z = 3.2;
  const top = a => { const t = a * Math.PI / 180; return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t), z]; };
  const right = poly(P, [[3, 0, 0], [3, 3, 0], top(45), top(-45)], 'fr');
  const left = poly(P, [[3, 3, 0], [0, 3, 0], top(135), top(45)], 'fl');
  const e = P(1.5, 1.5, z), rx = r1(r * 18 * 1.4142);
  const sq = poly(P, [[0, 0, 0], [3, 0, 0], [3, 3, 0], [0, 3, 0]], 'dash');
  return svgWrap(sq + right + left + `<ellipse class="hl" cx="${e[0]}" cy="${e[1]}" rx="${rx}" ry="${r1(rx / 2)}"/>` +
    line(P, [3, 0, 0], [3, 3, 0], 'dash') + line(P, [3, 3, 0], [0, 3, 0], 'dash') + callout(P(3, 1.5, 0)[0], P(3, 1.5, 0)[1], 190, 140, 'A') +
    callout(e[0] + rx, e[1], 176, 30, 'B') + note(60, 152, 'blend from A to B', 'start'));
};
ART.axes = () => {
  const ox = 100, oy = 105, s = 14;
  const Q = (x, y, z) => [r1(ox + (x + y) * s), r1(oy + ((x - y) / 2 - z) * s)];
  let g = '';
  for (let k = 0; k <= 4; k++) { const a = Q(k, 0, 0), b = Q(k, 4, 0), c = Q(0, k, 0), d = Q(4, k, 0);
    g += `<line class="dk" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/><line class="dk" x1="${c[0]}" y1="${c[1]}" x2="${d[0]}" y2="${d[1]}"/>`; }
  const ax = (to, col, t) => { const o = Q(0, 0, 0), e = Q(...to);
    return `<line x1="${o[0]}" y1="${o[1]}" x2="${e[0]}" y2="${e[1]}" style="stroke:var(${col})" stroke-width="3" stroke-linecap="round"/>` +
      `<text class="lbl" style="fill:var(${col})" x="${e[0] + 6}" y="${e[1] + 4}">${t}</text>`; };
  const o = Q(0, 0, 0);
  return svgWrap(g + ax([4.6, 0, 0], '--ax-x', 'X') + ax([0, 4.6, 0], '--ax-y', 'Y') + ax([0, 0, 4.4], '--ax-z', 'Z') +
    callout(o[0], o[1], 66, 134, 'origin') + note(120, 154, 'three axes meet at the origin'));
};

// Boolean operations, plan view
const boolArt = kind => {
  const id = 'b' + (++UID);
  const A = `<rect x="45" y="35" width="80" height="70"/>`, B = `<circle cx="125" cy="100" r="38"/>`;
  let res = '';
  if (kind === 'union') res = `<g style="fill:var(--accent)" opacity=".5">${A}${B}</g>`;
  if (kind === 'subtract') res = `<mask id="${id}"><rect width="240" height="160" fill="#fff"/><g fill="#000">${B}</g></mask><g mask="url(#${id})" style="fill:var(--accent)" opacity=".5">${A}</g>`;
  if (kind === 'intersect') res = `<clipPath id="${id}">${A}</clipPath><g clip-path="url(#${id})" style="fill:var(--accent)" opacity=".5">${B}</g>`;
  const orig = `<g class="dk" style="fill:none">${A}${B}</g>`;
  const txt = { union: 'A + B', subtract: 'A minus B', intersect: 'A and B overlap' }[kind];
  return svgWrap(orig + res + `<text class="lbl2" x="60" y="52">A</text><text class="lbl2" x="150" y="128">B</text>` + note(120, 154, txt + ' (plan view)'));
};
ART.union = () => boolArt('union');
ART.subtract = () => boolArt('subtract');
ART.intersect = () => boolArt('intersect');

ART.mirror = () => {
  const P = I(120, 70, 14);
  const A = [[-4, 0], [-1.5, 0], [-1.5, 1], [-2.8, 1], [-2.8, 3], [-4, 3]];
  const Bm = A.map(p => [-p[0], p[1]]);
  const plane = [[0, -.5, 0], [0, 3.5, 0], [0, 3.5, 3], [0, -.5, 3]];
  const t = P(0, -.5, 3);
  return svgWrap(prism(P, A, 0, 2) + poly(P, plane, 'dash') + prism(P, Bm, 0, 2) + callout(t[0], t[1], 160, 24, 'plane') +
    note(120, 154, 'copy flipped across the plane'));
};
ART.linpattern = () => {
  const P = I(110, 62, 15);
  let s = box(P, 0, 0, 0, 5, 3, .8);
  [.8, 1.8, 2.8, 3.8].forEach((x, i) => { s += cyl(P, x, 1.5, .4, .8, .8, { hl: i > 0 }); });
  const a = P(.8, 1.5, 2.4), b = P(3.8, 1.5, 2.4);
  return svgWrap(s + arrow(a[0], a[1], b[0] + 6, b[1] - 1) + note(120, 154, '1 original + 3 copies in a row'));
};
ART.circpattern = () => {
  const P = I(120, 74, 15);
  let s = cyl(P, 0, 0, 2.6, 0, .7);
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3 + Math.PI / 6;
    s += holeCut(P, circlePts(1.7 * Math.cos(a), 1.7 * Math.sin(a), .38, 14), .7, .7, { hl: true });
  }
  return svgWrap(s + dotAt(P, [0, 0, .7], 'adot', 3.5) + note(120, 154, 'copies spaced around a center'));
};
