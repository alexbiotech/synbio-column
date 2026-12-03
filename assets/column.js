(() => {
  const track = document.querySelector('.cards-track');
  const prevBtn = document.querySelector('[data-cards-prev]');
  const nextBtn = document.querySelector('[data-cards-next]');
  const statusEl = document.querySelector('[data-cards-status]');
  const slides = Array.from(document.querySelectorAll('.card-slide'));
  const dialog = document.getElementById('card-dialog');
  if (!track || !slides.length) return;

  function cardStep() {
    const first = slides[0];
    if (!first) return 280;
    const gap = parseFloat(getComputedStyle(track).gap) || 14;
    return first.getBoundingClientRect().width + gap;
  }

  function syncDeckStatus() {
    if (!statusEl) return;
    const step = cardStep();
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (maxScroll <= 16) {
      statusEl.textContent = `1 / ${slides.length}`;
      return;
    }
    let idx = Math.round(track.scrollLeft / step) + 1;
    if (track.scrollLeft >= maxScroll - 4) idx = slides.length;
    idx = Math.max(1, Math.min(slides.length, idx));
    statusEl.textContent = `${idx} / ${slides.length}`;
  }

  let raf = 0;
  track.addEventListener('scroll', () => {
    if (!raf) {
      raf = requestAnimationFrame(() => {
        raf = 0;
        syncDeckStatus();
      });
    }
  }, { passive: true });
  window.addEventListener('load', syncDeckStatus);
  window.addEventListener('resize', syncDeckStatus);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(syncDeckStatus).observe(track);
  }
  syncDeckStatus();

  if (prevBtn) prevBtn.addEventListener('click', () => track.scrollBy({ left: -cardStep() * 2, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  if (nextBtn) nextBtn.addEventListener('click', () => track.scrollBy({ left: cardStep() * 2, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));

  if (!dialog) return;
  const dlgImg = dialog.querySelector('img');
  const dlgIdx = dialog.querySelector('[data-dialog-idx]');
  const dlgPrev = dialog.querySelector('[data-dialog-prev]');
  const dlgNext = dialog.querySelector('[data-dialog-next]');
  const dlgClose = dialog.querySelector('[data-dialog-close]');
  let cur = 0;

  function show(i) {
    cur = (i + slides.length) % slides.length;
    const img = slides[cur].querySelector('img');
    dlgImg.src = img.currentSrc || img.src;
    dlgImg.alt = img.alt;
    dlgIdx.textContent = `${cur + 1} / ${slides.length}`;
  }
  slides.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      show(idx);
      dialog.showModal();
    });
  });
  dlgPrev.addEventListener('click', () => show(cur - 1));
  dlgNext.addEventListener('click', () => show(cur + 1));
  dlgClose.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'ArrowRight') show(cur + 1);
  });
})();
