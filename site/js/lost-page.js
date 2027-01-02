// The "page not found" scene. The still picture shows first, then the 3D version takes its place and moves.
// People who have asked for less movement, or to save data, keep the still picture.
const box = document.querySelector('.lost'), canvas = box.querySelector('canvas'), button = box.querySelector('button');
const START = 0.025; // where the still picture was taken
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) addEventListener('load', async () => {
  try {
    const { createLost, SECONDS } = await import('./lost.js'), scene = await createLost(canvas);
    let at = START, last = 0, raf = 0, playing = true, visible = true;
    const tick = (time) => { at += Math.min(50, last ? time - last : 0) / 1000 / SECONDS; last = time; scene.draw(at % 1); raf = playing && visible ? requestAnimationFrame(tick) : 0; };
    const run = () => { if (!raf && playing && visible) { last = 0; raf = requestAnimationFrame(tick); } };
    scene.draw(at); box.classList.add('on'); button.hidden = false;
    button.onclick = () => { playing = !playing; button.textContent = playing ? 'Pause' : 'Play'; run(); };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(box);
    new ResizeObserver(() => { if (!raf) scene.draw(at % 1); }).observe(box);
  } catch { /* the still picture stays */ }
});
