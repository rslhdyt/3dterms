// Features, mesh health and printing
const arc = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});
ART.fillet = () => {
  const P = I(115, 62, 16);
  const o = [[0, 0], [4, 0], ...arc(3, 2, 1, 0, 90, 6), [0, 3]];
  const m = P(3 + Math.cos(Math.PI / 4), 2 + Math.sin(Math.PI / 4), 1);
  return svgWrap(prism(P, o, 0, 2, { hlSeg: [2, 3, 4, 5, 6, 7] }) + callout(m[0], m[1], 182, 128, 'fillet') + note(120, 152, 'rounded edge with a radius'));
};
ART.chamfer = () => {
  const P = I(115, 62, 16), m = P(3.5, 2.5, 1);
  return svgWrap(prism(P, [[0, 0], [4, 0], [4, 2], [3, 3], [0, 3]], 0, 2, { hlSeg: [2] }) + callout(m[0], m[1], 182, 128, 'chamfer') + note(120, 152, 'flat angled cut across an edge'));
};
ART.hole = () => {
  const P = I(120, 56, 16), e = P(2.9, 2, 2);
  return svgWrap(box(P, 0, 0, 0, 4, 4, 2) + holeCut(P, circlePts(2, 2, .9, 24), 2, 2, { hl: true }) +
    callout(e[0], e[1], 180, 30, 'hole') + note(120, 152, 'a round cut through or into a solid'));
};
const hatch = id => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" style="stroke:var(--muted)" stroke-width="1"/></pattern>`;
const section = (L, R, hl, label, px, py) => {
  const id = 'h' + (++UID), f = `style="fill:url(#${id})"`;
  return svgWrap(hatch(id) + `<polygon class="ln" ${f} points="${L}"/><polygon class="ln" ${f} points="${R}"/>` +
    `<polygon class="hl" points="${hl}"/><line class="dk" x1="120" y1="30" x2="120" y2="130"/>` +
    callout(px, py, 150, 22, label) + note(120, 152, 'cross-section view'));
};
ART.counterbore = () => section('20,40 84,40 84,65 102,65 102,120 20,120', '220,40 156,40 156,65 138,65 138,120 220,120', '84,40 156,40 156,65 84,65', 'counterbore', 140, 52);
ART.countersink = () => section('20,40 84,40 102,58 102,120 20,120', '220,40 156,40 138,58 138,120 220,120', '84,40 156,40 138,58 102,58', 'countersink', 140, 48);
ART.pocket = () => {
  const P = I(115, 50, 14), c = P(2.5, 2, 1);
  return svgWrap(cavity(P, 0, 0, 0, 5, 4, 2, 1, 1, 3, 2, 1, { hl: true }) + callout(c[0], c[1], 182, 30, 'pocket') + note(120, 152, 'recess cut down from a face'));
};
ART.slot = () => {
  const P = I(115, 60, 14), e = P(4.35, 1.5, 1.2);
  return svgWrap(box(P, 0, 0, 0, 5, 3, 1.2) + holeCut(P, stadium(1.2, 1.5, 3.8, 1.5, .55), 1.2, 1.2, { hl: true }) +
    callout(e[0], e[1], 186, 36, 'slot') + note(120, 152, 'an elongated hole'));
};
ART.boss = () => {
  const P = I(115, 70, 14), e = P(2.5, 2, 1.4), rx = .9 * 14 * 1.4142;
  return svgWrap(box(P, 0, 0, 0, 5, 4, .8) + cyl(P, 2.5, 2, .9, .8, 1.2, { hl: true }) + holeCut(P, circlePts(2.5, 2, .4, 14), 2, 1.2, { through: false }) +
    callout(r1(e[0] + rx), e[1], 190, 40, 'boss') + note(120, 152, 'raised cylinder, often for a screw'));
};
ART.rib = () => {
  const P = I(110, 66, 15), c = P(1.5, 2.6, 1.6);
  return svgWrap(box(P, 0, 0, 0, 5, 4, .8) + box(P, 0, 0, .8, .8, 4, 2.6) +
    poly(P, [[.8, 2, 3.4], [.8, 2.6, 3.4], [3, 2.6, .8], [3, 2, .8]], 'hl') + poly(P, [[.8, 2.6, .8], [3, 2.6, .8], [.8, 2.6, 3.4]], 'hl') +
    callout(c[0], c[1], 190, 30, 'rib') + note(120, 152, 'thin wall that stiffens a corner'));
};
ART.draft = () => svgWrap(`<polygon class="fl" points="70,130 170,130 158,40 82,40"/><line class="dk" x1="170" y1="30" x2="170" y2="130"/>` +
  `<path class="ac" d="M170,106 A24 24 0 0 0 166.8,106.2"/><text class="lbl" x="178" y="104">draft</text>` +
  `<line class="ac" x1="170" y1="130" x2="158" y2="40"/>` + note(120, 152, 'taper for easy release from a mold'));

ART.manifold = () => {
  const { P } = cube(), m = P(3, 1.5, 3);
  return svgWrap(box(P, 0, 0, 0, 3, 3, 3, { top: true, right: true }) + line(P, [3, 0, 3], [3, 3, 3], 'ac') +
    callout(m[0], m[1], 182, 28, '2 faces') + note(120, 152, 'every edge joins exactly 2 faces'));
};
ART.nonmanifold = () => {
  const P = I(110, 70, 16), m = P(0, 0, 1.5);
  return svgWrap(poly(P, [[0, 0, 0], [2.5, -2.5, 0], [2.5, -2.5, 3], [0, 0, 3]], 'fi') + poly(P, [[0, 0, 0], [3, 0, 0], [3, 0, 3], [0, 0, 3]], 'fr') +
    poly(P, [[0, 0, 0], [0, 3, 0], [0, 3, 3], [0, 0, 3]], 'fl') + line(P, [0, 0, 0], [0, 0, 3], 'ac') +
    callout(m[0], m[1], 62, 22, '3 faces') + note(120, 152, 'one edge, three faces: invalid'));
};
ART.overhang = () => svgWrap(`<line class="ln" style="stroke-width:3" x1="40" y1="130" x2="205" y2="130"/>` +
  `<polygon class="dash" points="110,95 175,60 175,130 110,130"/>` +
  `<polygon class="fl" points="70,130 110,130 110,95 175,60 175,40 70,40"/>` +
  `<line class="ac" x1="110" y1="95" x2="175" y2="60"/>` + callout(142, 78, 172, 104, 'overhang') +
  `<text class="lbl2" x="143" y="122" text-anchor="middle">support</text><text class="lbl2" x="40" y="146">print bed</text>`);
ART.bbox = () => {
  const P = I(120, 66, 18), w = 3, d = 2.6, h = 2;
  const c = [[0, 0, 0], [w, 0, 0], [w, d, 0], [0, d, 0], [0, 0, h], [w, 0, h], [w, d, h], [0, d, h]];
  const e = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  const t = P(w, 0, h);
  return svgWrap(prism(P, Lshape, 0, h) + e.map(([a, b]) => line(P, c[a], c[b], 'dash')).join('') +
    callout(t[0], t[1], 148, 22, 'bounding box') + note(120, 152, 'smallest box that fits the part'));
};
