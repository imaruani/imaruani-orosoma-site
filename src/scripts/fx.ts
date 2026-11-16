/**
 * Effets d'interface : barre de progression, projecteur sur les cartes,
 * compteurs animés, ligne de progression du parcours.
 * Tout est désactivé ou figé si l'utilisateur réduit les animations.
 */
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Barre de progression de lecture
const bar = document.querySelector<HTMLElement>('.scroll-progress');
// Ligne de progression du parcours
const timeline = document.querySelector<HTMLElement>('[data-timeline]');
const steps = timeline ? Array.from(timeline.querySelectorAll<HTMLElement>('li')) : [];

let ticking = false;
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const doc = document.documentElement;
    const max = doc.scrollHeight - innerHeight;
    if (bar) bar.style.setProperty('--progress', String(max > 0 ? scrollY / max : 0));
    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const mid = innerHeight * 0.6;
      const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
      timeline.style.setProperty('--p', reduce ? '1' : p.toFixed(3));
      steps.forEach((li) => {
        const lr = li.getBoundingClientRect();
        li.classList.toggle('is-lit', reduce || lr.top + 24 < mid);
      });
    }
  });
};
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

// Projecteur qui suit le curseur
document.querySelectorAll<HTMLElement>('.spot').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});

// Compteurs : anime les nombres présents dans les chiffres clés.
const animateNumbers = (root: Element) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) {
    const n = walker.currentNode as Text;
    if (/\d/.test(n.nodeValue || '') && n.parentElement?.closest('.stat-value')) nodes.push(n);
  }
  nodes.forEach((node) => {
    const original = node.nodeValue || '';
    const targets = original.match(/\d+/g)?.map(Number) ?? [];
    const t0 = performance.now();
    const dur = 1400;
    const frame = (t: number) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      let i = 0;
      node.nodeValue = original.replace(/\d+/g, () => String(Math.round(targets[i++] * e)));
      if (k < 1) requestAnimationFrame(frame);
      else node.nodeValue = original;
    };
    requestAnimationFrame(frame);
  });
};
if (!reduce && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { animateNumbers(en.target); io.unobserve(en.target); }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('[data-countup]').forEach((el) => io.observe(el));
}

// Halo qui suit la souris
const glow = document.querySelector<HTMLElement>('.cursor-glow');
if (glow && !reduce) {
  addEventListener('pointermove', (e) => {
    glow.style.left = `${e.clientX}px`;
    glow.style.top = `${e.clientY}px`;
  }, { passive: true });
}

// Panneau « Analyse » du hero : balayage en boucle jusqu'à la valeur indiquée
document.querySelectorAll<HTMLElement>('[data-hud-count]').forEach((el) => {
  const target = Number(el.dataset.hudCount) || 0;
  const bar = el.closest('.hud')?.querySelector<HTMLElement>('[data-hud-bar]');
  if (reduce) { el.textContent = String(target); bar?.style.setProperty('--w', '100%'); return; }
  let v = 0;
  setInterval(() => {
    v = v >= target ? 0 : Math.min(target, v + Math.ceil(target / 40));
    el.textContent = String(v).padStart(3, '0');
    bar?.style.setProperty('--w', `${(v / target) * 100}%`);
  }, 90);
});

// Manifeste : les mots s'allument au fil du défilement
const mani = document.querySelector<HTMLElement>('[data-manifesto]');
if (mani) {
  const words = Array.from(mani.querySelectorAll<HTMLElement>('.w'));
  const light = () => {
    const r = mani.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
    words.forEach((w, i) => w.classList.toggle('on', reduce || i < p * words.length));
  };
  addEventListener('scroll', light, { passive: true });
  light();
}
