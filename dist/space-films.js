/* Progressive enhancement isolated to the space archive. */
(() => {
  'use strict';
  const section = document.querySelector('#spaces');
  if (!section) return;
  const cards = [...section.querySelectorAll('.space-card')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const gaze = document.querySelector('.gaze-cursor');
  const cursor = document.createElement('div');
  cursor.className = 'space-film-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.textContent = '감상하기 ↗';
  section.append(cursor);
  cards.forEach(card => {
    const progress = document.createElement('span');
    progress.className = 'film-progress';
    progress.setAttribute('aria-hidden', 'true');
    card.append(progress);
  });
  section.classList.add('space-editorial');

  const clamp = value => Math.max(0, Math.min(1, value));
  const paused = () => reduce.matches || document.body.classList.contains('motion-paused');
  let inView = false;
  let frame = 0;
  let currentCard = null;
  let cursorFrame = 0;
  let cursorX = 0, cursorY = 0, targetX = 0, targetY = 0;

  function update() {
    frame = 0;
    if (!inView) return;
    const still = paused();
    const viewport = innerHeight;
    for (const card of cards) {
      if (card.classList.contains('filtered-out')) continue;
      const media = card.querySelector('.space-media');
      const rect = media.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > viewport + 100) continue;
      const entry = clamp((viewport - rect.top) / (viewport * .7));
      const eased = 1 - Math.pow(1 - entry, 3);
      const progress = clamp((viewport - rect.top) / (viewport + rect.height));
      card.style.setProperty('--film-inset', still ? '0%' : `${(1 - eased) * (innerWidth > 780 ? 9 : 3)}%`);
      card.style.setProperty('--film-scale', still ? '1' : String(1.04 + (1 - eased) * .06));
      card.style.setProperty('--film-drift', still ? '0px' : `${(progress - .5) * (innerWidth > 780 ? 22 : 8)}px`);
      const copy = clamp((viewport - (rect.bottom + 20)) / (viewport * .25));
      card.style.setProperty('--film-copy-y', still ? '0px' : `${(1 - copy) * 16}px`);
      card.style.setProperty('--film-copy-opacity', still ? '1' : String(.4 + copy * .6));
      card.style.setProperty('--film-progress', still ? '1' : String(progress));
    }
  }
  function schedule() {
    if (!frame && inView) frame = requestAnimationFrame(update);
  }
  function clearPointer() {
    cursor.classList.remove('is-active');
    gaze?.classList.remove('over-space-film');
    if (currentCard) {
      currentCard.style.removeProperty('--film-x');
      currentCard.style.removeProperty('--film-y');
    }
    currentCard = null;
    cancelAnimationFrame(cursorFrame);
    cursorFrame = 0;
  }
  function moveCursor() {
    cursorFrame = 0;
    if (!currentCard) return;
    cursorX += (targetX - cursorX) * .18;
    cursorY += (targetY - cursorY) * .18;
    cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0)`;
    if (Math.abs(targetX - cursorX) + Math.abs(targetY - cursorY) > .1) {
      cursorFrame = requestAnimationFrame(moveCursor);
    }
  }
  section.addEventListener('pointermove', event => {
    const button = event.target.closest('.space-open');
    if (!button || event.pointerType !== 'mouse' || !fine.matches || paused()) {
      clearPointer();
      return;
    }
    const card = button.closest('.space-card');
    if (currentCard !== card) {
      clearPointer();
      currentCard = card;
      cursorX = event.clientX;
      cursorY = event.clientY;
    }
    targetX = event.clientX;
    targetY = event.clientY;
    const rect = button.getBoundingClientRect();
    card.style.setProperty('--film-x', `${((event.clientX - rect.left) / rect.width - .5) * 12}px`);
    card.style.setProperty('--film-y', `${((event.clientY - rect.top) / rect.height - .5) * 8}px`);
    cursor.classList.add('is-active');
    gaze?.classList.add('over-space-film');
    if (!cursorFrame) cursorFrame = requestAnimationFrame(moveCursor);
  }, { passive: true });
  section.addEventListener('pointerleave', clearPointer);
  section.addEventListener('click', () => { clearPointer(); schedule(); });
  window.addEventListener('scroll', () => { clearPointer(); schedule(); }, { passive: true });
  window.addEventListener('resize', () => { clearPointer(); schedule(); });
  window.addEventListener('blur', clearPointer);
  const resetMotion = () => { clearPointer(); schedule(); };
  reduce.addEventListener('change', resetMotion);
  fine.addEventListener('change', resetMotion);
  new MutationObserver(resetMotion).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearPointer();
    else schedule();
  });
  new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    if (inView) schedule();
    else clearPointer();
  }, { rootMargin: '150px' }).observe(section);
})();
