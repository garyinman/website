// About page slides: native horizontal scroller with Previous/Next, dots and arrow keys.
{
  const list = document.querySelector('.slides');
  const slides = [...list.children];
  const dots = [...document.querySelectorAll('.dots button')];
  const prev = document.querySelector('.deck .prev'), next = document.querySelector('.deck .next');
  let current = 0;
  const go = i => {
    i = Math.max(0, Math.min(slides.length - 1, i));
    list.scrollTo({ left: slides[i].offsetLeft - list.offsetLeft, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const mark = i => {
    current = i;
    dots.forEach((d, j) => d.setAttribute('aria-current', j === i ? 'true' : 'false'));
    prev.disabled = i === 0; next.disabled = i === slides.length - 1;
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) mark(slides.indexOf(e.target)); }), { root: list, threshold: 0.6 });
  slides.forEach(s => io.observe(s));
  prev.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));
  dots.forEach((d, j) => d.addEventListener('click', () => go(j)));
  list.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
  });
  mark(0);
}
