// Movement is off for anyone whose device asks for less of it
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add(still ? 'still' : 'motion');
// Some devices block 3D, such as an iPhone in Lockdown Mode. They keep the pictures, without the buttons that need 3D
if (!window.WebGL2RenderingContext) document.documentElement.classList.add('flat');

// Phone menu
const button = document.getElementById('menu-button'), menu = document.getElementById('menu'), bar = document.querySelector('.bar');
const setMenu = (open) => { menu.hidden = !open; button.setAttribute('aria-expanded', open); button.textContent = open ? 'Close' : 'Menu'; };
button.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); button.focus(); } });
document.addEventListener('click', (e) => { if (!e.target.closest('.bar')) setMenu(false); });
bar.addEventListener('focusout', (e) => { if (e.relatedTarget && !bar.contains(e.relatedTarget)) setMenu(false); });

// 3D machines: loaded when nearly on screen, run only while visible, can be paused
const MACHINES = { digger: { file: './digging-digger.js', make: 'createDigger', start: 0.4 }, loader: { file: './loader.js', make: 'createLoader', start: 0.36 }, tractor: { file: './tractor.js', make: 'createTractor', start: 0.2 }, forklift: { file: './forklift.js', make: 'createForklift', start: 0.32 }, bucket: { file: './bucket.js', make: 'createBucket', start: 0.45 }, dumper: { file: './dumper.js', make: 'createDumper', start: 0.46 }, generator: { file: './generator.js', make: 'createGenerator', start: 0.3 } };
document.querySelectorAll('[data-machine]').forEach((box) => {
  const { file, make, start } = MACHINES[box.dataset.machine], canvas = box.querySelector('canvas'), toggle = box.querySelector('button');
  let rig, seconds = 1, playing = !still, visible = false, clock = 0, last = 0, raf = 0;
  const label = () => { const name = playing ? 'Pause animation' : 'Play animation'; toggle.setAttribute('aria-label', name); toggle.title = name; toggle.classList.toggle('paused', !playing); };
  const tick = (now) => { clock += Math.max(0, Math.min(50, now - last)) / 1000; last = now; rig.draw(clock / seconds); raf = requestAnimationFrame(tick); };
  const run = () => { cancelAnimationFrame(raf); raf = 0; if (rig && playing && visible) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const group = box.closest('.hero .stage') || box; // home page: one pause button's choice covers every machine
  toggle.addEventListener('click', () => group.dispatchEvent(new CustomEvent('playing', { detail: !playing })));
  group.addEventListener('playing', (e) => { playing = e.detail; label(); run(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(box);
  const near = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    try {
      await document.fonts.load('800 20px Archivo');
      const machine = await import(file);
      seconds = machine.SECONDS; clock = start * seconds; rig = machine[make](canvas, true); rig.draw(start);
      box.classList.add('live'); toggle.hidden = false; label(); run();
      addEventListener('resize', () => rig.draw(clock / seconds));
    } catch (err) { console.warn('3D view not available, showing the picture instead.', err); if (group !== box) { toggle.hidden = false; label(); } } // the home page pictures still change, so they still need a pause button
  }, { rootMargin: '900px' });
  near.observe(box);
});
