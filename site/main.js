document.getElementById('year').textContent = new Date().getFullYear();

// Mobile nav
const toggle = document.querySelector('.nav-toggle');
const links = document.getElementById('nav-links');
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));

// Header background on scroll
const header = document.querySelector('.site-header');
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// Trailer modal (video loads only when opened)
const modal = document.getElementById('modal');
const video = document.getElementById('trailer');
function openTrailer() {
  if (!video.src) video.src = 'assets/bam-teaser.mp4';
  modal.hidden = false;
  video.play().catch(() => {});
}
function closeTrailer() {
  video.pause();
  modal.hidden = true;
}
document.getElementById('open-trailer').addEventListener('click', openTrailer);
document.getElementById('close-trailer').addEventListener('click', closeTrailer);
modal.addEventListener('click', e => { if (e.target === modal) closeTrailer(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeTrailer(); });

// Reveal on scroll
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    io.unobserve(en.target);
  });
}, { threshold: .15 });
document.querySelectorAll('.svc, .tile, .squad-row article, .collage figure, .featured-copy, .belief-copy, .loop-box')
  .forEach(el => { el.classList.add('reveal'); io.observe(el); });

// Count-up stats
const counters = document.querySelectorAll('[data-count]');
const co = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
    const t0 = performance.now(), dur = 1400;
    (function tick(t) {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
    co.unobserve(el);
  });
}, { threshold: .6 });
counters.forEach(c => co.observe(c));

// Newsletter (demo — connect to your email provider)
document.getElementById('loop-form').addEventListener('submit', e => {
  e.preventDefault();
  document.getElementById('form-msg').textContent = "You're in the loop! 🎮";
  e.target.reset();
});
