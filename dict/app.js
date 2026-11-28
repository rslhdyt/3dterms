const grid = document.getElementById('grid'), chips = document.getElementById('chips'), q = document.getElementById('q');
const countEl = document.getElementById('count'), emptyEl = document.getElementById('empty');
let active = 'All';
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const cards = TERMS.map(t => {
  let art = '';
  try { art = ART[t.id]().replace('role="img"', `role="img" aria-label="Illustration of ${esc(t.name)}"`); } catch (e) { console.error(t.id, e); }
  const el = document.createElement('article');
  el.className = 'card'; el.id = t.id;
  el.innerHTML = `${art}<div class="body"><span class="group">${t.group}</span><h2>${esc(t.name)}</h2>` +
    `<p class="aka">Also called: ${esc(t.aka)}</p><p class="def">${esc(t.def)}</p><p class="note">${esc(t.note)}</p></div>`;
  el.dataset.text = (t.name + ' ' + t.aka + ' ' + t.def).toLowerCase();
  el.dataset.group = t.group;
  grid.appendChild(el);
  return el;
});

['All', ...GROUPS].forEach(g => {
  const b = document.createElement('button');
  b.className = 'chip'; b.type = 'button'; b.textContent = g; b.setAttribute('aria-pressed', g === 'All');
  b.onclick = () => { active = g; [...chips.children].forEach(c => c.setAttribute('aria-pressed', c === b)); apply(); };
  chips.appendChild(b);
});

function apply() {
  const s = q.value.trim().toLowerCase();
  let n = 0;
  cards.forEach(c => {
    const ok = (active === 'All' || c.dataset.group === active) && (!s || c.dataset.text.includes(s));
    c.hidden = !ok; if (ok) n++;
  });
  countEl.textContent = `${n} of ${TERMS.length} terms`;
  emptyEl.hidden = n > 0;
}
q.addEventListener('input', apply);
apply();
