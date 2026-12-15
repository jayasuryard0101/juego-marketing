(() => {
  'use strict';

  const root = document.documentElement;
  const toggle = document.querySelector('#motion-toggle');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = 'juego-motion';
  let userPaused = false;
  try { userPaused = localStorage.getItem(storageKey) === 'paused'; } catch {}

  function applyPreference() {
    const paused = preference.matches || userPaused;
    root.dataset.motion = paused ? 'paused' : 'active';
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.disabled = preference.matches;
    toggle.title = preference.matches ? 'Motion is paused by your device settings' : paused ? 'Resume motion' : 'Pause motion';
    document.dispatchEvent(new Event('juego-motion-change'));
  }

  toggle.addEventListener('click', () => {
    userPaused = !userPaused;
    try { localStorage.setItem(storageKey, userPaused ? 'paused' : 'active'); } catch {}
    applyPreference();
  });
  preference.addEventListener('change', applyPreference);
  applyPreference();

  const ambientElements = document.querySelectorAll('[data-atmosphere], .ww3-hero, .bam-logo, .join-box');
  const visibility = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => target.classList.toggle('is-visible', isIntersecting));
  });
  ambientElements.forEach(element => visibility.observe(element));

  const emberColors = ['#ff5128', '#ff7639', '#ff9a50', '#ffc278'];

  function createGlow() {
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 64;
    const context = sprite.getContext('2d');
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255,163,76,.95)');
    gradient.addColorStop(.25, 'rgba(255,76,31,.62)');
    gradient.addColorStop(.57, 'rgba(240,32,17,.21)');
    gradient.addColorStop(1, 'rgba(160,8,12,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
    return sprite;
  }

  const glow = createGlow();
  document.querySelectorAll('[data-embers]').forEach(canvas => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const hero = Boolean(canvas.closest('.masthead'));
    const battlefield = canvas.dataset.embers === 'battlefield';
    const spawnStart = hero ? .44 : .1;
    const spawnWidth = battlefield ? .42 : hero ? .58 : .84;
    const layer = canvas.parentElement;
    let width, height, particles, visible = false, frame = 0, previous = 0;

    function ignite(particle, initial = false) {
      particle.x = width * (spawnStart + Math.random() * spawnWidth);
      particle.y = height * (.68 + Math.random() * .33);
      particle.age = initial ? Math.random() : 0;
      particle.life = 1.5 + Math.random() * 4;
      particle.speed = 28 + Math.random() * (hero ? 105 : 68);
      particle.drift = (Math.random() - .45) * 37;
      particle.phase = Math.random() * Math.PI * 2;
      particle.size = .65 + Math.random() * 2.1;
      particle.color = emberColors[Math.floor(Math.random() * emberColors.length)];
      if (initial) particle.y -= particle.age * particle.life * particle.speed;
      return particle;
    }

    function resize() {
      width = layer.clientWidth;
      height = layer.clientHeight;
      const scale = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * scale);
      canvas.height = Math.floor(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const count = hero ? (width < 700 ? 42 : 78) : 30;
      particles = Array.from({ length: count }, () => ignite({}, true));
    }

    function draw(time) {
      const elapsed = previous ? Math.min((time - previous) / 1000, .045) : 0;
      previous = time;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      // Soft, rising light to tie the sparks to the glowing ground in the artwork.
      for (let i = 0; i < 6; i++) {
        const cycle = (time / (3200 + i * 370) + i / 6) % 1;
        const size = (hero ? 75 : 45) + cycle * 70;
        const x = width * (battlefield ? .1 + i * .055 : hero ? .57 + i * .064 : .27 + i * .1);
        const y = height * (.94 - cycle * (hero ? .28 : .17));
        ctx.globalAlpha = Math.sin(cycle * Math.PI) * (hero ? .23 : .16);
        ctx.drawImage(glow, x - size / 2 + Math.sin(cycle * 7 + i) * 17, y - size, size, size * 1.45);
      }

      for (const spark of particles) {
        spark.age += elapsed / spark.life;
        spark.y -= spark.speed * elapsed;
        spark.x += (spark.drift + Math.sin(time / 510 + spark.phase) * 21) * elapsed;
        if (spark.age >= 1 || spark.y < -8) ignite(spark);

        const warmth = 1 - spark.age;
        ctx.globalAlpha = Math.min(spark.age * 12, 1) * warmth * (.72 + .24 * Math.sin(time / 96 + spark.phase));
        ctx.fillStyle = spark.color;
        ctx.fillRect(spark.x, spark.y, spark.size, spark.size * (spark.speed > 78 ? 2.45 : 1.15));
        if (spark.size > 1.6) {
          const halo = spark.size * 6;
          ctx.drawImage(glow, spark.x - halo / 2, spark.y - halo / 2, halo, halo);
        }
      }

      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    }

    function sync() {
      const running = visible && !document.hidden && root.dataset.motion === 'active';
      if (running && !frame) frame = requestAnimationFrame(draw);
      if (!running && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = 0;
        ctx.clearRect(0, 0, width, height);
      }
    }

    new ResizeObserver(resize).observe(layer);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(layer);
    document.addEventListener('juego-motion-change', sync);
    document.addEventListener('visibilitychange', sync);
    resize();
  });
})();
