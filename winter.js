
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

  const COUNT = 125;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function createFlake(randomY = false) {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      size: Math.random() * 2.5 + 1,
      speed: Math.random() * 0.8 + 0.4,
      drift: Math.random() * 0.6 - 0.3,
      opacity: Math.random() * 0.5 + 0.3,
      phase: Math.random() * Math.PI * 2
    };
  }

  function init() {
    resize();
    flakes = Array.from({ length: COUNT }, () => createFlake(true));
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    flakes.forEach(f => {
      f.phase += 0.01;
      f.y += f.speed;
      f.x += f.drift + Math.sin(f.phase) * 0.25;

      if (f.y > height + 10) {
        Object.assign(f, createFlake());
      }

      if (f.x < -10) f.x = width + 10;
      if (f.x > width + 10) f.x = -10;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${f.opacity})`;
      ctx.fill();
    });

    requestAnimationFrame(animate);
  }

  init();
  window.addEventListener("resize", resize);
  animate();
})();
