(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const motionPaused = () => systemMotion.matches || document.documentElement.dataset.motion === 'paused';

  /* ---------- Achievements ---------- */
  const ACH = {
    start:        ['🎮', 'Press Start',          'Explore one of the studio’s games'],
    'trailer-bam':['🎬', 'Squad Up',             'Watch the BAM teaser'],
    'trailer-ww3':['🪖', 'Boots on the Ground',  'Watch the WW3 teaser'],
    roster:       ['🧑‍🚀', 'Full Squad',           'Inspect all 7 BAM heroes'],
    manual:       ['🗺️', 'Command Center',       'Walk through all 7 WW3 steps'],
    shield:       ['🛡️', 'Untouchable',          'Raise the Peace Shield'],
    waitlist:     ['📬', 'Day One',              'Join the waitlist'],
    konami:       ['🕹️', 'Old School',           'Enter the secret code'],
    max:          ['🏁', 'Max Level',            'Scroll all the way down'],
  };
  const KEY = 'juego-achievements-v1';
  let got = new Set();
  try { got = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) {}
  const list = $('#trophy-list'), count = $('#trophy-count');
  $('#trophy-total').textContent = Object.keys(ACH).length;
  list.innerHTML = Object.entries(ACH).map(([id, [ic, t, d]]) =>
    `<li data-id="${id}" class="${got.has(id) ? 'got' : ''}"><i>${ic}</i><div><b>${t}</b><span>${d}</span></div></li>`).join('');
  count.textContent = got.size;

  function unlock(id) {
    if (got.has(id) || !ACH[id]) return;
    got.add(id);
    try { localStorage.setItem(KEY, JSON.stringify([...got])); } catch (e) {}
    $(`li[data-id="${id}"]`, list).classList.add('got');
    count.textContent = got.size;
    const btn = $('#trophy-btn'); btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
    const [ic, t, d] = ACH[id];
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<i>${ic}</i><div><small>ACHIEVEMENT UNLOCKED</small><b>${t}</b><span>${d}</span></div>`;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), 4300);
    if (got.size === Object.keys(ACH).length) setTimeout(() => confetti(80), 600);
  }

  const tbtn = $('#trophy-btn'), tpanel = $('#trophy-panel');
  tbtn.addEventListener('click', e => {
    e.stopPropagation();
    tpanel.hidden = !tpanel.hidden;
    tbtn.setAttribute('aria-expanded', String(!tpanel.hidden));
  });
  document.addEventListener('click', e => { if (!tpanel.hidden && !tpanel.contains(e.target)) { tpanel.hidden = true; tbtn.setAttribute('aria-expanded', 'false'); } });

  /* ---------- Header and reading progress ---------- */
  const hud = $('#hud'), fill = $('#xp-fill');
  let ticking = false;
  function onScroll() {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(scrollY / max, 1) : 0;
    fill.style.width = (p * 100).toFixed(1) + '%';
    hud.classList.toggle('scrolled', scrollY > 30);
    if (p > .985) unlock('max');
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* Mobile menu */
  const burger = $('#burger'), nav = $('#hud-nav');
  burger.addEventListener('click', () => { const o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', String(o)); });
  $$('a', nav).forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }));

  /* ---------- Reveal + counters ---------- */
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .12, rootMargin: '0px 0px -40px' });
  $$('.reveal').forEach(el => io.observe(el));

  const co = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target, end = +el.dataset.count, t0 = performance.now();
    (function tick(t) { const p = Math.min((t - t0) / 1400, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1 && !motionPaused()) requestAnimationFrame(tick); else el.textContent = end; })(t0);
    co.unobserve(el);
  }), { threshold: .6 });
  if (!motionPaused()) $$('[data-count]').forEach(c => co.observe(c));

  /* ---------- Game select ---------- */
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => unlock('start')));

  /* ---------- Video players ---------- */
  $$('.player').forEach(pl => {
    const v = $('video', pl), btn = $('.play', pl), id = pl.dataset.achv;
    v.controls = false;
    const start = () => {
      if (!v.src) { v.src = v.dataset.src; }
      v.controls = true; pl.classList.add('playing');
      v.play().catch(() => {});
      unlock(id);
      // pause the other teaser
      $$('.player video').forEach(o => { if (o !== v) o.pause(); });
    };
    btn.addEventListener('click', start);
    if (pl.id) $$('[data-play-teaser]').filter(link => link.hash === '#' + pl.id).forEach(link => {
      link.addEventListener('click', start);
    });
    v.addEventListener('play', () => { pl.classList.add('playing'); unlock(id); });
  });

  /* ---------- BAM roster ---------- */
  const HEROES = [
    ['Demolitions',    'Blaze', 'Walks into the blast radius on purpose. Flames follow his fist and the front line follows him.', [92, 55, 30]],
    ['Arcane Support', 'Hex',   'Bends the battlefield with glowing sigils. One look and the odds start to tilt.',                 [78, 70, 62]],
    ['Marksman',       'Viper', 'Cool, quick and always smiling. Every arrow is already on its way before you see him.',          [74, 88, 28]],
    ['Field Medic',    'Nova',  'Keeps the squad standing with glowing gloves and a steady voice on comms.',                       [40, 68, 96]],
    ['Close Combat',   'Ruby',  'Fast hands, sharper grin. Gets in your space and ends the argument with a staff.',                [66, 90, 34]],
    ['Commander',      'The Commander', 'Sees the whole map from above and calls the shots. The Commander layer starts here.',     [58, 60, 90]],
    ['Field Agent',    'Ace',   'Shades on, rules off. Handles the jobs nobody else can, always with a smirk.',                    [70, 76, 52]],
  ];
  const roster = $('#roster');
  const portraits = $$('.roster-portraits img', roster), picks = $$('.roster-pick button', roster);
  const seen = new Set([0]);
  function pickHero(i) {
    const h = HEROES[i];
    portraits.forEach((p, k) => p.classList.toggle('on', k === i));
    picks.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', String(k === i)); });
    $('#r-role').textContent = h[0]; $('#r-name').textContent = h[1]; $('#r-bio').textContent = h[2];
    ['b1', 'b2', 'b3'].forEach((id, k) => { $('#' + id).style.width = h[3][k] + '%'; });
    seen.add(i); if (seen.size === HEROES.length) unlock('roster');
  }
  picks.forEach((b, i) => b.addEventListener('click', () => pickHero(i)));
  roster.addEventListener('keydown', e => {
    const cur = picks.findIndex(b => b.classList.contains('on'));
    if (e.key === 'ArrowRight') { pickHero((cur + 1) % picks.length); picks[(cur + 1) % picks.length].focus(); }
    if (e.key === 'ArrowLeft') { const n = (cur + picks.length - 1) % picks.length; pickHero(n); picks[n].focus(); }
  });
  const ro = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { pickHero(0); ro.disconnect(); } }), { threshold: .3 });
  ro.observe(roster);

  /* ---------- Lightbox ---------- */
  const lb = $('#lightbox'), lbImg = $('#lb-img');
  $$('[data-zoom]').forEach(b => b.addEventListener('click', () => { lbImg.src = b.dataset.zoom; lbImg.alt = $('img', b).alt; lb.hidden = false; }));
  const closeLb = () => { lb.hidden = true; lbImg.src = ''; };
  lb.addEventListener('click', closeLb);
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!lb.hidden) closeLb();
    if (!tpanel.hidden) { tbtn.click(); tbtn.focus(); }
    if (nav.classList.contains('open')) { burger.click(); burger.focus(); }
  });

  /* ---------- WW3 manual / phone ---------- */
  const steps = $$('#manual .steps button'), shots = $$('#phone .screen img'), cap = $('#phone-cap');
  const stepSeen = new Set([0]);
  function setStep(i) {
    steps.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', String(k === i)); });
    shots.forEach(im => im.classList.toggle('on', im.dataset.k === steps[i].dataset.img));
    cap.textContent = `Step ${String(i + 1).padStart(2, '0')} / ${String(steps.length).padStart(2, '0')}`;
    $('#phone').classList.toggle('shield-on', steps[i].dataset.img === 'shield');
    stepSeen.add(i); if (stepSeen.size === steps.length) unlock('manual');
  }
  steps.forEach((b, i) => b.addEventListener('click', () => setStep(i)));
  // auto-advance while the section is in view and the user has not interacted
  let auto = null, userTouched = false, cur = 0;
  steps.forEach(b => b.addEventListener('click', () => { userTouched = true; clearInterval(auto); }));
  let manualVisible = false;
  function syncManual() {
    clearInterval(auto);
    if (manualVisible && !userTouched && !motionPaused()) {
      auto = setInterval(() => { cur = (cur + 1) % steps.length; setStep(cur); }, 3600);
    }
  }
  const mo = new IntersectionObserver(([entry]) => {
    manualVisible = entry.isIntersecting;
    syncManual();
  }, { threshold: .5 });
  document.addEventListener('juego-motion-change', syncManual);
  mo.observe($('#manual'));

  /* ---------- Peace Shield toy ---------- */
  const sBtn = $('#shield-btn'), sCard = $('#shield-card'), sMsg = $('#shield-msg');
  sBtn.addEventListener('click', () => {
    const on = sCard.classList.toggle('shield-on');
    sBtn.setAttribute('aria-pressed', String(on));
    sBtn.textContent = on ? 'Lower the Shield' : 'Raise the Shield';
    sMsg.textContent = on ? 'Shield active: all attacks blocked.' : 'Your base is exposed.';
    if (on) unlock('shield');
  });

  /* ---------- Rail drag-scroll ---------- */
  const rail = $('#rail'); let down = false, sx = 0, sl = 0;
  rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = rail.scrollLeft; rail.style.scrollSnapType = 'none'; });
  addEventListener('pointerup', () => { if (down) { down = false; rail.style.scrollSnapType = ''; } });
  addEventListener('pointermove', e => { if (down) rail.scrollLeft = sl - (e.clientX - sx); });

  /* ---------- 3D tilt cards ---------- */
  if (matchMedia('(hover: hover)').matches) {
    $$('.tilt').forEach(c => {
      document.addEventListener('juego-motion-change', () => { if (motionPaused()) c.style.transform = ''; });
      c.addEventListener('pointermove', e => {
        if (motionPaused()) return;
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(800px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateY(-6px)`;
      });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
  }

  /* ---------- Waitlist form ---------- */
  const form = $('#join-form'), msg = $('#form-msg');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const email = $('#email').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.className = 'form-msg err'; msg.textContent = 'Enter a valid email to join.'; $('#email').focus(); return; }
    const games = $$('input[name="g"]:checked', form).map(i => i.value);
    try {
      const entries = JSON.parse(localStorage.getItem('juego-waitlist') || '[]');
      entries.push({ email, games, t: Date.now() });
      localStorage.setItem('juego-waitlist', JSON.stringify(entries));
    } catch {
      msg.className = 'form-msg err';
      msg.textContent = 'Your browser could not save this entry.';
      return;
    }
    msg.className = 'form-msg';
    msg.textContent = 'Your interests were saved in this browser.';
    form.reset(); $$('input[name="g"]', form).forEach((i, k) => { i.checked = k < 2; });
    unlock('waitlist'); confetti(60);
  });

  /* ---------- Konami easter egg ---------- */
  const code = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a']; let pos = 0;
  document.addEventListener('keydown', e => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = k === code[pos] ? pos + 1 : (k === code[0] ? 1 : 0);
    if (pos === code.length) { pos = 0; unlock('konami'); confetti(120); }
  });

  function confetti(n) {
    if (motionPaused()) return;
    const cols = ['#ffd400', '#ff2e3a', '#19e3ff', '#8b3dff', '#ff8a1a', '#d6b25e'];
    for (let i = 0; i < n; i++) {
      const c = document.createElement('i'); c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw'; c.style.background = cols[i % cols.length];
      c.style.animationDuration = (2 + Math.random() * 2.2) + 's'; c.style.animationDelay = Math.random() * .6 + 's';
      c.style.transform = `rotate(${Math.random() * 360}deg)`;
      document.body.appendChild(c); setTimeout(() => c.remove(), 5200);
    }
  }

  $('#year').textContent = new Date().getFullYear();
})();
