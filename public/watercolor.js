const canvas = document.querySelector('.watercolor');
const ctx = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const pointer = matchMedia('(hover: hover) and (pointer: fine)');

if (ctx && !motion.matches && pointer.matches) {
  const hero = canvas.parentElement;
  const colors = ['145, 153, 106', '197, 140, 96', '171, 153, 91'];
  const brushes = colors.map(color => {
    const brush = document.createElement('canvas');
    brush.width = brush.height = 220;
    const ink = brush.getContext('2d');
    for (let layer = 0; layer < 38; layer += 1) {
      const x = 75 + Math.random() * 70;
      const y = 75 + Math.random() * 70;
      const radius = 26 + Math.random() * 46;
      const wash = ink.createRadialGradient(x, y, 2, x, y, radius);
      wash.addColorStop(0, `rgba(${color}, 0.15)`);
      wash.addColorStop(0.65, `rgba(${color}, 0.065)`);
      wash.addColorStop(1, `rgba(${color}, 0)`);
      ink.fillStyle = wash;
      ink.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    return brush;
  });
  let bounds;
  let frame = 0;
  let last;
  const blooms = [];

  new ResizeObserver(() => {
    bounds = canvas.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(bounds.width * scale);
    canvas.height = Math.round(bounds.height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }).observe(canvas);

  function paint(now) {
    ctx.clearRect(0, 0, bounds.width, bounds.height);
    while (blooms.length && now - blooms[0].start >= 2200) blooms.shift();
    for (const bloom of blooms) {
      const age = Math.max(0, (now - bloom.start) / 2200);
      const size = bloom.size * (0.34 + 0.66 * (1 - (1 - age) ** 3));
      ctx.globalAlpha = Math.min(1, age * 11) * (1 - age) ** 1.45 * 0.65;
      ctx.drawImage(bloom.brush, bloom.x - size / 2, bloom.y - size / 2, size, size);
    }
    frame = blooms.length ? requestAnimationFrame(paint) : 0;
  }

  hero.addEventListener('pointermove', event => {
    if (!bounds || event.pointerType === 'touch' || motion.matches || !pointer.matches) return;
    const now = performance.now();
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (last && (now - last.start < 42 || Math.hypot(x - last.x, y - last.y) < 19)) return;
    const brush = brushes[Math.min(brushes.length - 1, Math.floor(x / bounds.width * brushes.length))];
    last = { x, y, start: now, size: 220 + Math.random() * 85, brush };
    blooms.push(last);
    if (!frame) frame = requestAnimationFrame(paint);
  });
  hero.addEventListener('pointerleave', () => { last = undefined; });
  motion.addEventListener('change', () => {
    if (!motion.matches) return;
    cancelAnimationFrame(frame);
    frame = 0;
    blooms.length = 0;
    last = undefined;
    if (bounds) ctx.clearRect(0, 0, bounds.width, bounds.height);
  });
}
