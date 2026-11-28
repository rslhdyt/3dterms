// Anatomy and body types
const cube = () => { const P = I(120, 80, 16); return { P, base: box(P, 0, 0, 0, 3, 3, 3) }; };

ART.vertex = () => {
  const { P, base } = cube();
  const others = [[3, 0, 3], [0, 3, 3], [0, 0, 3], [3, 0, 0], [0, 3, 0], [3, 3, 0]].map(p => dotAt(P, p)).join('');
  return svgWrap(base + others + callout(120, 80, 165, 40, 'vertex') + note(120, 152, 'one point: x, y, z'));
};
ART.edge = () => {
  const { P, base } = cube();
  return svgWrap(base + line(P, [3, 3, 0], [3, 3, 3], 'ac') + dotAt(P, [3, 3, 0], 'dot') + dotAt(P, [3, 3, 3], 'dot') +
    callout(120, 104, 170, 130, 'edge') + note(120, 152, 'a line between two vertices'));
};
ART.face = () => {
  const { P } = cube();
  return svgWrap(box(P, 0, 0, 0, 3, 3, 3, { top: true }) + callout(120, 56, 170, 26, 'face') + note(120, 152, 'a bounded surface patch'));
};
ART.triangle = () => {
  const { P, base } = cube();
  return svgWrap(base + poly(P, [[3, 0, 3], [3, 3, 3], [0, 3, 3]], 'hl') + line(P, [3, 0, 3], [0, 3, 3], 'ln') +
    callout(P(2, 2, 3)[0], P(2, 2, 3)[1], 170, 26, 'triangle') + note(120, 152, '3 vertices, 3 edges, 1 flat face'));
};
ART.mesh = () => {
  const { P, base } = cube();
  let g = '', d = '';
  for (let k = 1; k < 3; k++) {
    g += line(P, [k, 0, 3], [k, 3, 3]) + line(P, [0, k, 3], [3, k, 3]);
    g += line(P, [3, k, 0], [3, k, 3]) + line(P, [3, 0, k], [3, 3, k]);
    g += line(P, [k, 3, 0], [k, 3, 3]) + line(P, [0, 3, k], [3, 3, k]);
  }
  for (let a = 0; a <= 3; a++) for (let b = 0; b <= 3; b++) {
    d += dotAt(P, [a, b, 3], 'dot', 1.8) + dotAt(P, [3, a, b], 'dot', 1.8) + dotAt(P, [a, 3, b], 'dot', 1.8);
  }
  return svgWrap(base + g + d + callout(P(1, 1, 3)[0], P(1, 1, 3)[1], 175, 26, 'mesh') + note(120, 152, 'vertices + edges + faces'));
};
ART.normal = () => {
  const { P } = cube();
  const a = P(1.5, 1.5, 3), b = P(1.5, 1.5, 5.4);
  return svgWrap(box(P, 0, 0, 0, 3, 3, 3, { top: true }) + arrow(a[0], a[1], b[0], b[1]) +
    `<text class="lbl" x="${b[0] + 10}" y="${b[1] + 8}">normal</text>` + note(120, 152, 'points straight out of a face'));
};
ART.sheet = () => {
  const P = I(100, 62, 16);
  const flat = [[0, 1.2, 0], [4, 1.2, 0], [4, 3, 0], [0, 3, 0]], wall = [[0, 1.2, 0], [4, 1.2, 0], [4, 1.2, 2.2], [0, 1.2, 2.2]];
  const c = P(2, 2.2, 0);
  return svgWrap(poly(P, wall, 'fr') + poly(P, flat, 'ft') + poly(P, wall, 'hl') + poly(P, flat, 'hl') +
    callout(c[0], c[1], 190, 128, 'sheet') + note(120, 152, 'has area, no thickness, no volume'));
};
ART.solid = () => {
  const P = I(120, 80, 16);
  const topL = [[0, 0, 3], [3, 0, 3], [3, 1.5, 3], [1.5, 1.5, 3], [1.5, 3, 3], [0, 3, 3]];
  const rightL = [[3, 0, 0], [3, 3, 0], [3, 3, 1.5], [3, 1.5, 1.5], [3, 1.5, 3], [3, 0, 3]];
  const leftL = [[0, 3, 0], [3, 3, 0], [3, 3, 1.5], [1.5, 3, 1.5], [1.5, 3, 3], [0, 3, 3]];
  const floor = [[1.5, 1.5, 1.5], [3, 1.5, 1.5], [3, 3, 1.5], [1.5, 3, 1.5]];
  const w1 = [[1.5, 1.5, 1.5], [1.5, 3, 1.5], [1.5, 3, 3], [1.5, 1.5, 3]];
  const w2 = [[1.5, 1.5, 1.5], [3, 1.5, 1.5], [3, 1.5, 3], [1.5, 1.5, 3]];
  const c = P(1.5, 2.25, 2.25);
  return svgWrap(poly(P, rightL, 'fr') + poly(P, leftL, 'fl') + poly(P, topL, 'ft') +
    [floor, w1, w2].map(f => poly(P, f, 'hl')).join('') + callout(c[0], c[1], 170, 26, 'solid') +
    note(120, 152, 'closed volume: inside is material'));
};
ART.slab = () => {
  const P = I(115, 62, 13), c = P(2.5, 2, 1);
  return svgWrap(box(P, 0, 0, 0, 5, 4, 1, { top: true }) + callout(c[0], c[1], 186, 38, 'slab') +
    note(120, 138, 'length and width are much bigger') + note(120, 152, 'than the thickness'));
};
ART.shell = () => {
  const P = I(120, 72, 16), c = P(2.75, 1.5, 3);
  return svgWrap(cavity(P, 0, 0, 0, 3, 3, 3, 0.5, 0.5, 2, 2, 2.5, { hlRim: true }) +
    callout(c[0], c[1], 176, 26, 'wall') + note(120, 152, 'hollow body: only the walls remain'));
};
ART.primitive = () => {
  const P1 = I(40, 100, 10), P2 = I(95, 100, 10);
  const rx = r1(1 * 10 * 1.4142), ry = r1(rx / 2);
  const cone = `<path class="fl" d="M${150 - rx},106 A${rx} ${ry} 0 0 0 ${150 + rx},106 L150,66 Z"/>`;
  const sph = `<circle class="fl" cx="205" cy="95" r="16"/><ellipse class="dk" cx="205" cy="95" rx="16" ry="6"/>`;
  return svgWrap(box(P1, 0, 0, 0, 2, 2, 2) + cyl(P2, 0, 0, 1, 0, 2) + cone + sph +
    note(40, 140, 'box') + note(95, 140, 'cylinder') + note(150, 140, 'cone') + note(205, 140, 'sphere') +
    note(120, 20, 'basic starting shapes'));
};
