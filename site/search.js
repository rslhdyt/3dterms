// Progressive enhancement: search and group filter over the pre-rendered cards.
(() => {
  const tools = document.querySelector('.tools'), q = document.getElementById('q'), chips = document.getElementById('chips');
  const countEl = document.getElementById('count'), emptyEl = document.getElementById('empty');
  const cards = [...document.querySelectorAll('.card')];
  if (!tools || !cards.length) return;
  tools.hidden = false;
  let active = 'All';
  chips.addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (!b) return;
    active = b.dataset.group;
    [...chips.children].forEach(c => c.setAttribute('aria-pressed', c === b));
    apply();
  });
  function apply() {
    const s = q.value.trim().toLowerCase();
    let n = 0;
    cards.forEach(c => {
      const ok = (active === 'All' || c.dataset.group === active) && (!s || c.dataset.text.includes(s));
      c.hidden = !ok; if (ok) n++;
    });
    countEl.textContent = `${n} ${countEl.dataset.of} ${cards.length} ${countEl.dataset.terms}`;
    emptyEl.hidden = n > 0;
  }
  q.addEventListener('input', apply);
  apply();
})();
