// Story slides: native horizontal scroller with Previous/Next, dots and arrow keys.
// With data-auto on the deck, it moves on by itself, pausing while hovered, focused or touched,
// and not at all for people who ask for reduced motion.
{
  const deck = document.querySelector('.deck');
  const list = deck.querySelector('.slides');
  const slides = [...list.children];
  const dots = [...deck.querySelectorAll('.dots button')];
  const prev = deck.querySelector('.prev'), next = deck.querySelector('.next');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  const go = i => {
    i = (i + slides.length) % slides.length;
    list.scrollTo({ left: slides[i].offsetLeft - list.offsetLeft, behavior: still ? 'auto' : 'smooth' });
  };
  const mark = i => {
    current = i;
    dots.forEach((d, j) => d.setAttribute('aria-current', j === i ? 'true' : 'false'));
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) mark(slides.indexOf(e.target)); }), { root: list, threshold: 0.6 });
  slides.forEach(s => io.observe(s));
  prev.addEventListener('click', () => { go(current - 1); restart(); });
  next.addEventListener('click', () => { go(current + 1); restart(); });
  dots.forEach((d, j) => d.addEventListener('click', () => { go(j); restart(); }));
  list.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); restart(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); restart(); }
  });
  mark(0);

  // Each slide stays up long enough to read comfortably: at least 10 seconds, longer for longer text.
  const base = parseInt(deck.dataset.auto || '0', 10);
  const readTime = el => Math.max(10000, el.textContent.trim().split(/\s+/).length * 420);
  let timer = null, paused = false;
  const schedule = () => {
    clearTimeout(timer);
    if (!base || still) return;
    timer = setTimeout(function tick() {
      if (paused || document.hidden) { timer = setTimeout(tick, 1000); return; }
      go(current + 1);
      timer = setTimeout(tick, readTime(slides[(current + 1) % slides.length]));
    }, readTime(slides[current]));
  };
  function restart() { schedule(); }
  ['mouseenter', 'focusin', 'touchstart'].forEach(ev => deck.addEventListener(ev, () => { paused = true; }, { passive: true }));
  ['mouseleave', 'focusout'].forEach(ev => deck.addEventListener(ev, () => { paused = false; }));
  deck.addEventListener('touchend', () => { setTimeout(() => { paused = false; }, 4000); }, { passive: true });
  schedule();
}
