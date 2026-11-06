/**
 * Carrousel du hero.
 * - défilement automatique (data-interval, 4,5 s par défaut) ;
 * - pause au survol, au focus clavier, et via le bouton pause/lecture ;
 * - aucun défilement automatique si « réduire les animations » est activé ;
 * - flèches gauche/droite quand le focus est sur les indicateurs.
 */
/** Ajuste l'échelle des maquettes de téléphone à la place disponible dans chaque diapositive. */
function fitPhones(root: HTMLElement) {
  const boxes = root.querySelectorAll<HTMLElement>('.visual-mockup');
  const fit = () =>
    boxes.forEach((box) => {
      const phone = box.querySelector<HTMLElement>('.phone');
      if (!phone) return;
      const cs = getComputedStyle(box);
      const w = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const h = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      const scale = Math.min(1, w / 270, h / 570);
      if (scale > 0) phone.style.setProperty('--phone-scale', scale.toFixed(3));
    });
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(root);
}

export function initCarousel(root: HTMLElement) {
  fitPhones(root);
  const slides = Array.from(root.querySelectorAll<HTMLElement>('[data-slide]'));
  const dots = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-dot]'));
  const label = root.querySelector<HTMLElement>('[data-slide-label]');
  const toggle = root.querySelector<HTMLButtonElement>('[data-toggle]');
  const slidesBox = root.querySelector<HTMLElement>('.slides');
  const interval = Number(root.dataset.interval) || 4500;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (slides.length < 2) {
    toggle?.setAttribute('hidden', '');
    return;
  }

  let index = 0;
  let timer: number | undefined;
  let hovered = false;
  let focused = false;
  let userPaused = reduceMotion.matches;

  const show = (next: number) => {
    index = (next + slides.length) % slides.length;
    slides.forEach((s, i) => {
      const active = i === index;
      s.toggleAttribute('data-active', active);
      if (active) s.removeAttribute('aria-hidden');
      else s.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((d, i) => {
      if (i === index) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    if (label) label.textContent = slides[index].dataset.label ?? '';
  };

  const stop = () => {
    window.clearInterval(timer);
    timer = undefined;
  };

  const update = () => {
    const running = !userPaused && !hovered && !focused && !document.hidden;
    if (running && timer === undefined) timer = window.setInterval(() => show(index + 1), interval);
    if (!running) stop();
    // Annonce des changements uniquement quand le défilement est arrêté.
    slidesBox?.setAttribute('aria-live', userPaused ? 'polite' : 'off');
    if (toggle) {
      toggle.setAttribute('aria-label', userPaused ? 'Reprendre le défilement' : 'Mettre en pause le défilement');
      toggle.innerHTML = `<span class="${userPaused ? 'icon-play' : 'icon-pause'}" aria-hidden="true"></span>`;
    }
  };

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => show(i));
    dot.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + dots.length) % dots.length;
      show(next);
      dots[next].focus();
    });
  });

  toggle?.addEventListener('click', () => {
    userPaused = !userPaused;
    update();
  });

  root.addEventListener('mouseenter', () => { hovered = true; update(); });
  root.addEventListener('mouseleave', () => { hovered = false; update(); });
  root.addEventListener('focusin', () => { focused = true; update(); });
  root.addEventListener('focusout', (e) => {
    if (!root.contains(e.relatedTarget as Node)) { focused = false; update(); }
  });
  document.addEventListener('visibilitychange', update);
  reduceMotion.addEventListener('change', () => { userPaused = reduceMotion.matches; update(); });

  update();
}
