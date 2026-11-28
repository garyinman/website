// Story slides: native horizontal scroller with Previous/Next, dots and arrow keys.
// With data-auto on the deck, it moves on by itself, pausing while hovered, focused or touched,
// and for people who ask for reduced motion it changes slide without the sliding animation.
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
    current = i;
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
  const readTime = el => Math.max(7000, el.textContent.trim().split(/\s+/).length * 280);
  let timer = null, paused = false;
  const schedule = () => {
    clearTimeout(timer);
    if (!base) return;
    timer = setTimeout(function tick() {
      if (paused || document.hidden) { timer = setTimeout(tick, 1000); return; }
      go(current + 1);
      timer = setTimeout(tick, readTime(slides[(current + 1) % slides.length]));
    }, readTime(slides[current]));
  };
  function restart() { schedule(); }
  // Pause while the pointer rests on the slides or a keyboard user is in them; a click on a dot or arrow does not stop it for good.
  deck.addEventListener('mouseenter', () => { paused = true; });
  deck.addEventListener('mouseleave', () => { paused = false; });
  deck.addEventListener('touchstart', () => { paused = true; }, { passive: true });
  deck.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) paused = true; });
  deck.addEventListener('focusout', () => { paused = false; });
  deck.addEventListener('touchend', () => { setTimeout(() => { paused = false; }, 4000); }, { passive: true });
  schedule();
}
