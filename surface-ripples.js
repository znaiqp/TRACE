const canvas = document.querySelector('.surface-ripples');
const context = canvas.getContext('2d');
const gallery = document.querySelector('#media-dialog');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

if (context) {
  const timeStep = 1000 / 60;
  const settleTime = 3800;
  let surface, previous, image, bounds;
  let frame = 0, frameTime = 0, remainder = 0, lastInput = 0;
  let contact = null, lastTrail = null;

  function motionAllowed() {
    return !document.hidden && !reducedMotion.matches && !document.body.classList.contains('motion-paused');
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = frameTime = remainder = 0;
    contact = lastTrail = null;
    surface.fill(0);
    previous.fill(0);
    context.clearRect(0, 0, canvas.width, canvas.height);
  }

  function resize() {
    bounds = canvas.getBoundingClientRect();
    const scale = Math.min(1 / 6, 240 / Math.max(bounds.width, bounds.height));
    const width = Math.max(3, Math.round(bounds.width * scale));
    const height = Math.max(3, Math.round(bounds.height * scale));
    if (image && canvas.width === width && canvas.height === height) return;
    canvas.width = width;
    canvas.height = height;
    surface = new Float32Array(width * height);
    previous = new Float32Array(surface.length);
    image = context.createImageData(width, height);
    reset();
  }

  // A broad depression follows the touch. Smaller disturbances travel away from it.
  function deform(point, radiusInPixels, depth, grip = false) {
    const width = canvas.width;
    const height = canvas.height;
    const scale = width / bounds.width;
    const centerX = (point.x - bounds.left) * scale;
    const centerY = (point.y - bounds.top) * height / bounds.height;
    const radius = Math.max(3, radiusInPixels * scale);
    const limitX = Math.min(width - 1, Math.ceil(centerX + radius));
    const limitY = Math.min(height - 1, Math.ceil(centerY + radius));
    for (let y = Math.max(0, Math.floor(centerY - radius)); y <= limitY; y++) {
      for (let x = Math.max(0, Math.floor(centerX - radius)); x <= limitX; x++) {
        const distance = ((x - centerX) ** 2 + (y - centerY) ** 2) / (radius * radius);
        if (distance >= 1) continue;
        const weight = (1 - distance) ** 2;
        const index = y * width + x;
        if (grip) {
          const offset = (depth * weight - surface[index]) * weight * .36;
          surface[index] += offset;
          previous[index] += offset;
        } else {
          surface[index] += depth * weight;
          previous[index] += depth * weight * .79;
        }
      }
    }
  }

  function advance() {
    const { width, height } = canvas;
    const pixels = image.data;
    for (let y = 0; y < height; y++) {
      const row = y * width;
      const north = Math.max(0, y - 1) * width;
      const south = Math.min(height - 1, y + 1) * width;
      for (let x = 0; x < width; x++) {
        const index = row + x;
        const center = surface[index];
        const left = surface[row + Math.max(0, x - 1)];
        const right = surface[row + Math.min(width - 1, x + 1)];
        const up = surface[north + x];
        const down = surface[south + x];
        const laplacian = left + right + up + down - 4 * center;
        const velocity = (center - previous[index]) * .975;
        previous[index] = center + velocity + laplacian * .27 - center * .0025;

        // Light catches the slope of the surface, leaving a darker fold behind.
        const slope = (right - left) * .68 + (down - up) * .82;
        const highlight = slope > 0;
        const shine = Math.min(1, Math.abs(slope) * 3);
        const pixel = index * 4;
        pixels[pixel] = highlight ? 155 + 91 * shine : 15;
        pixels[pixel + 1] = highlight ? 221 + 29 * shine : 59;
        pixels[pixel + 2] = highlight ? 210 + 39 * shine : 66;
        pixels[pixel + 3] = Math.min(1, Math.abs(slope) * 2.2 + Math.abs(center) * .06) * (highlight ? 160 : 127);
      }
    }
    [surface, previous] = [previous, surface];
  }

  function draw(now) {
    frame = 0;
    if (!motionAllowed() || (!contact && now - lastInput > settleTime)) {
      reset();
      return;
    }
    remainder += frameTime ? Math.min(now - frameTime, 50) : timeStep;
    frameTime = now;
    if (remainder >= timeStep) {
      do {
        if (contact) deform(contact, 96, -1.7, true);
        advance();
        remainder -= timeStep;
      } while (remainder >= timeStep);
      context.putImageData(image, 0, 0);
    }
    frame = requestAnimationFrame(draw);
  }

  function wake(now) {
    lastInput = now;
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function position(event) {
    return { x: event.clientX, y: event.clientY, id: event.pointerId };
  }

  addEventListener('pointermove', event => {
    if (!event.isPrimary || !motionAllowed()) return;
    const point = position(event);
    if (contact?.id === point.id) contact = point;
    if (event.pointerType === 'touch' && !contact) return;
    const now = performance.now();
    if (lastTrail && now - lastTrail.time < 45) return;
    if (lastTrail && Math.hypot(point.x - lastTrail.x, point.y - lastTrail.y) < 18) return;
    deform(point, contact ? 54 : 42, contact ? -.37 : -.31);
    lastTrail = { ...point, time: now };
    wake(now);
  }, { passive: true });

  addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || !motionAllowed()) return;
    contact = position(event);
    deform(contact, 86, -.8);
    wake(performance.now());
  }, { passive: true });

  function release(event) {
    if (contact?.id !== event.pointerId) return;
    contact = null;
    if (!motionAllowed()) return;
    if (event.type === 'pointerup') deform(position(event), 65, .46);
    wake(performance.now());
  }

  addEventListener('pointerup', release, { passive: true });
  addEventListener('pointercancel', release, { passive: true });
  addEventListener('blur', reset);
  addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', reset);
  reducedMotion.addEventListener('change', reset);
  new MutationObserver(() => {
    if (!motionAllowed() && frame) reset();
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(() => {
    const layer = gallery.open ? gallery : document.body;
    layer.append(canvas);
    resize();
  }).observe(gallery, { attributes: true, attributeFilter: ['open'] });

  resize();
}
