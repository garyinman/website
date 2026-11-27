// Custom players for the songs page: one track plays at a time.
{
  const players = [...document.querySelectorAll('.player')];
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  players.forEach(p => {
    const audio = new Audio();
    audio.preload = 'none';
    audio.src = p.dataset.src;
    p._audio = audio;
    const btn = p.querySelector('.play'), seek = p.querySelector('.p-seek'), cur = p.querySelector('.cur');
    const title = p.querySelector('.p-title').textContent;
    const set = playing => {
      p.classList.toggle('is-playing', playing);
      btn.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + title);
    };
    btn.addEventListener('click', () => {
      if (audio.paused) {
        players.forEach(o => { if (o !== p && !o._audio.paused) o._audio.pause(); });
        audio.play().catch(() => set(false));
      } else audio.pause();
    });
    audio.addEventListener('play', () => set(true));
    audio.addEventListener('pause', () => set(false));
    audio.addEventListener('ended', () => { set(false); seek.value = 0; cur.textContent = '0:00'; });
    audio.addEventListener('timeupdate', () => {
      if (!audio.duration) return;
      seek.value = Math.round(audio.currentTime / audio.duration * 1000);
      seek.style.setProperty('--pct', seek.value / 10 + '%');
      cur.textContent = fmt(audio.currentTime);
    });
    seek.addEventListener('input', () => {
      seek.style.setProperty('--pct', seek.value / 10 + '%');
      if (audio.duration) audio.currentTime = seek.value / 1000 * audio.duration;
    });
  });
}
