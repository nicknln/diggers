{ // keeps these names separate from the other scripts
const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');

// The Machines menu opens when a mouse rests on it, or by click, touch or keyboard
const mores = [...document.querySelectorAll('.panel-button')], listOf = (b) => document.getElementById(b.getAttribute('aria-controls'));
const setMenu = (b, open) => { const list = listOf(b); if (list.hidden === !open) return; b.setAttribute('aria-expanded', open); list.hidden = !open; };
const shutAll = (but) => mores.forEach((b) => { if (b !== but) setMenu(b, false); });
mores.forEach((b) => {
  const item = b.parentElement; let timer = 0, byMouse = false;
  b.addEventListener('click', () => { const open = byMouse || b.getAttribute('aria-expanded') !== 'true'; byMouse = false; shutAll(b); setMenu(b, open); });
  item.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(timer); timer = setTimeout(() => { if (listOf(b).hidden) byMouse = true; shutAll(b); setMenu(b, true); }, 120); });
  item.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(timer); timer = setTimeout(() => { byMouse = false; if (!item.contains(document.activeElement) || !document.activeElement.matches(':focus-visible')) setMenu(b, false); }, 280); });
  item.addEventListener('focusout', (e) => { if (e.relatedTarget && !item.contains(e.relatedTarget)) shutAll(); });
});
document.addEventListener('keydown', (e) => { const b = e.key === 'Escape' && mores.find((x) => x.getAttribute('aria-expanded') === 'true'); if (b) { const inside = b.parentElement.contains(document.activeElement); shutAll(); if (inside) b.focus(); } });
document.addEventListener('click', (e) => { if (!e.target.closest('.top')) shutAll(); });
// 3D machines on the home page. The next one comes on every few seconds, and the ring round the pause button counts down to it.
// The countdown holds where it is while paused, off screen or in a background tab.
const stage = document.querySelector('.hero .stage'), slots = stage ? [...stage.querySelectorAll('.slot')] : [], TURN = 6000;
if (slots.length > 1) {
  let at = 0, shown = 0, onScreen = false, refocus = false, last = performance.now();
  const button = () => slots[at].querySelector('.pause');
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; }).observe(stage); // any part showing counts, the same as the machine's own movement
  const ready = () => slots[(at + 1) % slots.length].querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }); // fetch the next machine's pictures before its turn
  const next = () => {
    refocus = refocus || document.activeElement === button(); // keyboard users stay on the pause button
    slots[at].hidden = true; at = (at + 1) % slots.length; slots[at].hidden = false; shown = 0; ready();
  };
  const count = (now) => {
    const gap = Math.min(500, now - last), b = button(); last = now;
    if (refocus && !b.hidden) { refocus = false; if (document.activeElement === document.body) b.focus({ preventScroll: true }); }
    if (onScreen && !document.hidden && !b.classList.contains('paused') && !(lessMotion.matches && b.hidden)) { shown += gap; if (shown >= TURN) next(); }
    button().querySelector('.left circle').setAttribute('stroke-dasharray', `0 ${shown / TURN} 1 1`); // a gap that grows from the top, then the rest of the ring
    requestAnimationFrame(count);
  };
  requestAnimationFrame(count);
  if (document.readyState === 'complete') ready(); else addEventListener('load', ready);
}
// If the menu has more links than fit across the screen, use the Machines button instead
const strip = document.querySelector('.bar > .wrap'), fit = () => { strip.classList.remove('tight'); strip.classList.toggle('tight', strip.scrollWidth > strip.clientWidth + 1); };
fit(); addEventListener('resize', fit); document.fonts.ready.then(fit); new ResizeObserver(fit).observe(strip.querySelector('.brand')); // also when the letter spacing changes
}
{ // Machine pages: the name, price and quote button follow down the page once the main button has gone
const bar = document.querySelector('.follow'), button = document.querySelector('.buy .btn');
if (bar && button) new IntersectionObserver(([e]) => { const past = !e.isIntersecting && e.boundingClientRect.top < 100 && e.boundingClientRect.height > 0; bar.classList.toggle('on', past); bar.inert = !past; document.documentElement.classList.toggle('past', past); }, { rootMargin: '-80px 0px 0px' }).observe(button);
}

{ // Comparison tables: a keyboard stop only when there's something to slide sideways
const tables = [...document.querySelectorAll('.compare')], fit = () => tables.forEach((t) => { if (t.scrollWidth > t.clientWidth + 1) t.tabIndex = 0; else t.removeAttribute('tabindex'); });
fit(); addEventListener('resize', fit); document.fonts.ready.then(fit);
// Phones: the footer's lists fold up
document.querySelectorAll('.foot .fold').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true')));
}

{ // The phone button splits into phone and WhatsApp: point at it, tap it, or press Enter
const ring = document.querySelector('.dial'), b = ring.querySelector('button'), first = ring.querySelector('.pair a'); let t = 0;
  const set = (on) => { clearTimeout(t); ring.classList.toggle('open', on); b.setAttribute('aria-expanded', on); };
  ring.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') set(true); });
  ring.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') t = setTimeout(() => { if (!ring.querySelector(':focus-visible')) set(false); }, 250); });
  b.addEventListener('click', () => { set(true); first.focus({ focusVisible: false }); });
  ring.addEventListener('focusout', (e) => { if (!ring.contains(e.relatedTarget) && !ring.matches(':hover')) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ring.classList.contains('open')) { const inside = ring.contains(document.activeElement); set(false); if (inside) b.focus(); } });
  document.addEventListener('click', (e) => { if (!ring.contains(e.target)) set(false); });
}
{ // The first line of the home page heading names the machine on show
const box = document.querySelector('.turning');
  if (box) { const stage = document.querySelector('.hero .stage'); let now = box.textContent;
    const say = () => { const k = stage.querySelector('.slot:not([hidden])')?.dataset.title; if (!k || k === now) return; now = k; box.querySelectorAll('.out').forEach((o) => o.remove()); const old = box.lastElementChild, next = document.createElement('span'); next.textContent = k; next.className = 'in'; box.append(next); next.offsetWidth; old.className = 'out'; next.className = ''; setTimeout(() => old.remove(), 450); };
    new MutationObserver(say).observe(stage, { attributes: true, subtree: true, attributeFilter: ['hidden'] }); } }
