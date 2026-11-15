// Sonar Bloom reference. Six widening Gaussian wavefronts retain their birth positions.
const opening = document.querySelector('.opening');
const lockedContent = document.querySelectorAll('main > section:not(.opening), #topbar, #mobile-menu, .footer');
const skipLink = document.querySelector('.skip-link');
let openingLocked = !location.hash || location.hash === '#opening';
function setOpeningLock(locked) {
  openingLocked = locked;
  document.documentElement.classList.toggle('opening-locked', locked);
  lockedContent.forEach(element => { element.inert = locked; });
  skipLink.setAttribute('href', locked ? '#opening' : '#intro');
}
setOpeningLock(openingLocked);
let entering=false;
opening.querySelector('.opening-enter').addEventListener('click', event => {
  event.preventDefault();
  if(entering)return;
  entering=true;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('motion-paused');
  if(reduce){setOpeningLock(false);location.hash='home';return;}
  document.body.classList.add('opening-transition');
  setTimeout(()=>{
    setOpeningLock(false);
    history.replaceState(null,'','#home');
    document.querySelector('#home').scrollIntoView({behavior:'instant',block:'start'});
    document.querySelector('#home').focus({preventScroll:true});
    requestAnimationFrame(()=>document.body.classList.remove('opening-transition'));
    entering=false;
  },620);
});
// Explicit section links and browser history can resume the selected section.
window.addEventListener('hashchange', () => {
  if (openingLocked && location.hash && location.hash !== '#opening') setOpeningLock(false);
});

const canvas = opening.querySelector('canvas');
const context = canvas.getContext('2d', { alpha: false });

if (context) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const lifetime = 18;
  const interval = lifetime / 6;
  const waves = [];
  let width = 0, height = 0, density = 1;
  let frame = 0, last = 0, lastDraw = 0, time = 0, nextBirth = 0;
  let visible = false;
  const pointer = { x: .5, y: 1.14, active: false };
  const paused = () => reduced.matches || document.body.classList.contains('motion-paused');

  function emit(birth) {
    waves.push({ x: pointer.active ? pointer.x : .5, y: pointer.active ? pointer.y : 1.14, birth });
    if (waves.length > 6) waves.shift();
  }

  function resize() {
    const bounds = opening.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    if (!width || !height) return;
    density = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(1800000 / (width * height)));
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    draw();
  }

  function draw() {
    context.setTransform(density, 0, 0, density, 0, 0);
    context.globalCompositeOperation = 'source-over';
    context.fillStyle = '#030909';
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = 'lighter';
    const reach = Math.max(width, height) * 1.65;
    for (const wave of waves) {
      const progress = (time - wave.birth) / lifetime;
      if (progress < 0 || progress >= 1) continue;
      const radius = progress * reach;
      const softness = height * .018 + radius * .105;
      const inner = Math.max(0, radius - softness * 2.6);
      const outer = radius + softness * 2.6;
      const crest = (radius - inner) / Math.max(1, outer - inner);
      const opacity = Math.sin(Math.PI * progress) ** 1.5;
      const x = wave.x * width, y = wave.y * height;
      const gradient = context.createRadialGradient(x, y, inner, x, y, outer);
      gradient.addColorStop(0, 'rgba(4,40,38,0)');
      gradient.addColorStop(Math.max(0, crest - .24), `rgba(8,96,85,${opacity * .19})`);
      gradient.addColorStop(crest, `rgba(84,221,187,${opacity * .57})`);
      gradient.addColorStop(Math.min(1, crest + .14), `rgba(21,130,113,${opacity * .24})`);
      gradient.addColorStop(1, 'rgba(4,40,38,0)');
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
    }
    context.globalCompositeOperation = 'source-over';
  }

  function tick(now) {
    frame = 0;
    if (!visible || document.hidden || paused()) { last = 0; return; }
    if (last) time += Math.min(.1, (now - last) / 1000);
    last = now;
    if (time >= nextBirth) {
      emit(time);
      nextBirth = time + interval;
    }
    if (now - lastDraw >= 1000 / 30) {
      draw();
      lastDraw = now;
    }
    frame = requestAnimationFrame(tick);
  }

  function wake() {
    if (!frame && visible && !document.hidden && !paused()) {
      last = 0;
      frame = requestAnimationFrame(tick);
    }
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    if (paused()) draw();
    else wake();
  }

  for (let i = 5; i >= 0; i--) emit(-i * interval);
  nextBirth = interval;
  new ResizeObserver(resize).observe(opening);
  new IntersectionObserver(entries => {
    visible = entries[0].intersectionRatio >= .15;
    if (visible) wake();
    else { cancelAnimationFrame(frame); frame = 0; last = 0; }
  }, { threshold: [0, .15] }).observe(opening);
  new MutationObserver(syncMotion).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', syncMotion);
  reduced.addEventListener('change', syncMotion);
  opening.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || paused()) return;
    const bounds = opening.getBoundingClientRect();
    pointer.x = (event.clientX - bounds.left) / bounds.width;
    pointer.y = (event.clientY - bounds.top) / bounds.height;
    if (!pointer.active) {
      pointer.active = true;
      emit(time);
      nextBirth = time + interval;
    }
  }, { passive: true });
  opening.addEventListener('pointerleave', () => { pointer.active = false; });
  resize();
}
