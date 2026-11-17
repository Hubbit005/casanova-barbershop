// Wejście treści przy przewijaniu + uruchamianie/pauzowanie pętli animacji poza ekranem.
export function initReveal() {
  const revealTargets = document.querySelectorAll('[data-reveal-group], [data-reveal]:not([data-reveal-group] [data-reveal])');
  if (!('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-in'));
    document.querySelectorAll('[data-loop]').forEach((el) => el.classList.add('is-active'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    }
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  revealTargets.forEach((el) => io.observe(el));

  const loopIo = new IntersectionObserver((entries) => {
    for (const e of entries) {
      e.target.classList.toggle('is-active', e.isIntersecting);
      e.target.dispatchEvent(new CustomEvent('loopchange', { detail: e.isIntersecting }));
    }
  }, { rootMargin: '80px 0px' });
  document.querySelectorAll('[data-loop]').forEach((el) => loopIo.observe(el));
}
