
(() => {
  const canvas = document.createElement("canvas");
  canvas.id = "site-snow";
  canvas.style.cssText = `
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 9999;
  `;

  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  let width, height, flakes = [];

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const film = document.getElementById('film1127');
  let mobile, frame, last;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const compact = width <= 900 || (height <= 600 && matchMedia('(pointer: coarse)').matches);
    if (compact !== mobile) {
      mobile = compact;
      flakes = Array.from({length: mobile ? 33 : 100}, () => createFlake(true));
    }
  }

  function createFlake(randomY = false) {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      size: mobile ? .7 + Math.random() : .9 + Math.random() * 1.5,
      speed: mobile ? 7 + Math.random() * 9 : 13 + Math.random() * 17,
      drift: Math.random() * 6 - 3,
      opacity: mobile ? .12 + Math.random() * .2 : .2 + Math.random() * .32,
      phase: Math.random() * Math.PI * 2
    };
  }

  function animate(now) {
    const dt = Math.min((now - last) / 1000, .08);
    last = now;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#e2fff4';
    for (const f of flakes) {
      f.phase += .5 * dt;
      f.y += f.speed * dt;
      f.x += (f.drift + Math.sin(f.phase) * 4) * dt;
      if (f.y > height + 10) Object.assign(f, createFlake());
      if (f.x < -10) f.x = width + 10;
      if (f.x > width + 10) f.x = -10;
      ctx.globalAlpha = f.opacity;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      ctx.fill();
    }
    frame = requestAnimationFrame(animate);
  }

  function sync() {
    cancelAnimationFrame(frame);
    ctx.clearRect(0, 0, width, height);
    if (document.hidden || motion.matches || film?.open) return;
    last = performance.now();
    frame = requestAnimationFrame(animate);
  }
  canvas.setAttribute('aria-hidden','true');
  resize();
  sync();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener?.('change', sync);
  if (film) new MutationObserver(sync).observe(film, {attributes:true, attributeFilter:['open']});
})();
