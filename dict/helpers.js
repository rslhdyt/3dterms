// Isometric helpers. Screen x = (x - y) * s, screen y = ((x + y) / 2 - z) * s.
// Larger x or y means closer to the viewer. Visible faces: top, +x (right), +y (left).
const ART = {};
let UID = 0;
const r1 = n => Math.round(n * 10) / 10;
const I = (ox, oy, s = 16) => {
  const f = (x, y, z = 0) => [r1(ox + (x - y) * s), r1(oy + ((x + y) / 2 - z) * s)];
  f.s = s; return f;
};
const pts = a => a.map(p => p.join(',')).join(' ');
const P3 = (P, list) => list.map(p => P(p[0], p[1], p[2] || 0));
const poly = (P, list, cls, extra = '') => `<polygon class="${cls}" ${extra} points="${pts(P3(P, list))}"/>`;
const line = (P, a, b, cls = 'ln') => {
  const A = P(...a), B = P(...b);
  return `<line class="${cls}" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/>`;
};
const dotAt = (P, a, cls = 'dot', r = 2.5) => { const A = P(...a); return `<circle class="${cls}" cx="${A[0]}" cy="${A[1]}" r="${r}"/>`; };
const area2 = o => o.reduce((s, p, i) => { const q = o[(i + 1) % o.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);

// Extruded outline (x,y list, counter-clockwise with y up). opts: hlSeg (array), hlTop, noTop
function prism(P, outline, z0, h, opts = {}) {
  let o = outline.slice();
  if (area2(o) < 0) o.reverse();
  const n = o.length, quads = [];
  for (let i = 0; i < n; i++) {
    const a = o[i], b = o[(i + 1) % n];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const nx = dy / len, ny = -dx / len;
    if (nx + ny <= 0.01) continue;
    const hl = (opts.hlSeg || []).includes(i);
    const t = Math.max(0, Math.min(1, 0.5 + 0.5 * (ny - nx)));
    quads.push({ k: (a[0] + b[0] + a[1] + b[1]) / 2, hl, t, a, b });
  }
  quads.sort((p, q) => p.k - q.k);
  let out = '';
  for (const q of quads) {
    const list = [[q.a[0], q.a[1], z0], [q.b[0], q.b[1], z0], [q.b[0], q.b[1], z0 + h], [q.a[0], q.a[1], z0 + h]];
    out += poly(P, list, q.hl ? 'hl' : 'fl', q.hl ? '' : `style="fill:color-mix(in srgb,var(--fl) ${Math.round(q.t * 100)}%,var(--fr))"`);
  }
  if (!opts.noTop) out += poly(P, o.map(p => [p[0], p[1], z0 + h]), opts.hlTop ? 'hl' : 'ft');
  return out;
}
const rect = (x, y, w, d) => [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];
const box = (P, x, y, z, w, d, h, hl = {}) => {
  const seg = []; if (hl.right) seg.push(1); if (hl.left) seg.push(2);
  return prism(P, rect(x, y, w, d), z, h, { hlSeg: seg, hlTop: hl.top });
};
const circlePts = (cx, cy, r, n = 28) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});
const stadium = (x1, y1, x2, y2, r, n = 10) => {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI; out.push([x2 + r * Math.cos(a), y2 + r * Math.sin(a)]); }
  for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + (i / n) * Math.PI; out.push([x1 + r * Math.cos(a), y1 + r * Math.sin(a)]); }
  return out;
};
function cyl(P, cx, cy, r, z0, h, opts = {}) {
  const c0 = P(cx, cy, z0), c1 = P(cx, cy, z0 + h), rx = r1(r * P.s * 1.4142), ry = r1(rx / 2);
  const side = `M${c0[0] - rx},${c1[1]} L${c0[0] - rx},${c0[1]} A${rx} ${ry} 0 0 0 ${c0[0] + rx},${c0[1]} L${c0[0] + rx},${c1[1]} Z`;
  let s = `<path class="fl" d="${side}"/>`;
  if (opts.hl) s += `<path class="hl" d="${side}"/>`;
  s += `<ellipse class="${opts.hl ? 'hl' : 'ft'}" cx="${c1[0]}" cy="${c1[1]}" rx="${rx}" ry="${ry}"/>`;
  return s;
}
// Hole or slot cut into a top face at height z, depth down. opts: through (default true), hl
function holeCut(P, xy, z, depth, opts = {}) {
  const id = 'c' + (++UID);
  const top = xy.map(p => [p[0], p[1], z]);
  const low = xy.map(p => [p[0], p[1], z - depth]);
  const floor = opts.through === false ? 'fl' : 'fbg';
  return `<clipPath id="${id}"><polygon points="${pts(P3(P, top))}"/></clipPath>` +
    poly(P, top, opts.hl ? 'hl' : 'fi') +
    `<g clip-path="url(#${id})">${poly(P, low, floor)}</g>` +
    `<polygon class="ln" points="${pts(P3(P, top))}"/>`;
}
// Box with a rectangular cavity open at the top. opts: hl (cavity), hlRim
function cavity(P, x, y, z, w, d, h, ix, iy, iw, id, depth, opts = {}) {
  const zt = z + h, zf = zt - depth, c = opts.hl ? 'hl' : null;
  let s = poly(P, [[ix, iy, zf], [ix + iw, iy, zf], [ix + iw, iy + id, zf], [ix, iy + id, zf]], c || 'fl');
  s += poly(P, [[ix, iy, zf], [ix, iy + id, zf], [ix, iy + id, zt], [ix, iy, zt]], c || 'fr');
  s += poly(P, [[ix, iy, zf], [ix + iw, iy, zf], [ix + iw, iy, zt], [ix, iy, zt]], c || 'fi');
  s += prism(P, rect(x, y, w, d), z, h, { noTop: true });
  const O = pts(P3(P, rect(x, y, w, d).map(p => [p[0], p[1], zt])));
  const N = pts(P3(P, rect(ix, iy, iw, id).map(p => [p[0], p[1], zt])));
  s += `<path class="${opts.hlRim ? 'hl' : 'ft'}" fill-rule="evenodd" d="M${O.replace(/ /g, ' L')} Z M${N.replace(/ /g, ' L')} Z"/>`;
  return s;
}
function arrow(x1, y1, x2, y2, cls = 'ac') {
  const a = Math.atan2(y2 - y1, x2 - x1), L = 8;
  const p = k => [r1(x2 - L * Math.cos(a + k)), r1(y2 - L * Math.sin(a + k))];
  const A = p(0.45), B = p(-0.45);
  return `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${r1(x2 - 4 * Math.cos(a))}" y2="${r1(y2 - 4 * Math.sin(a))}"/>` +
    `<polygon class="hlf" points="${x2},${y2} ${A[0]},${A[1]} ${B[0]},${B[1]}"/>`;
}
// Label with a leader line ending at (px,py)
function callout(px, py, tx, ty, text) {
  const right = tx >= px;
  return `<line class="lead-l" x1="${tx}" y1="${ty}" x2="${px}" y2="${py}"/><circle class="adot" cx="${px}" cy="${py}" r="3.5"/>` +
    `<text class="lbl" x="${tx + (right ? 4 : -4)}" y="${ty + 4}" text-anchor="${right ? 'start' : 'end'}">${text}</text>`;
}
const note = (x, y, t, anchor = 'middle') => `<text class="lbl2" x="${x}" y="${y}" text-anchor="${anchor}">${t}</text>`;
const svgWrap = inner => `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg" role="img">${inner}</svg>`;
