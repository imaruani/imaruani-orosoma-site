/**
 * Interactions de la charte graphique :
 * - halo poudré sous la souris (cercle qui grandit et affiche « Voir » sur les liens et visuels) ;
 * - barre de progression de lecture ;
 * - projecteur discret sur les cartes ;
 * - jauges-score animées à l'apparition ;
 * - compteurs des chiffres clés ;
 * - ligne du parcours qui s'allume ;
 * - manifeste dont les mots s'allument.
 * Tout est désactivé ou figé si l'utilisateur réduit les animations.
 */
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

// Curseur : halo rose et fin cercle qui suivent la souris sans retard,
// éclaboussure rose au survol des liens et photos, et à chaque clic.
const halo = document.querySelector<HTMLElement>('.halo');
const ring = document.querySelector<HTMLElement>('.halo-ring');
const splash = (x: number, y: number, big = false) => {
  const el = document.createElement('div');
  el.className = 'splash';
  el.setAttribute('aria-hidden', 'true');
  el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  const ringEl = document.createElement('i');
  ringEl.className = 'ring';
  ringEl.style.setProperty('--r', big ? '5.5' : '3.5');
  el.appendChild(ringEl);
  const n = big ? 10 : 7;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
    const d = (big ? 38 : 26) + Math.random() * (big ? 26 : 14);
    const drop = document.createElement('i');
    drop.className = 'drop';
    drop.style.setProperty('--x', `${Math.cos(a) * d}px`);
    drop.style.setProperty('--y', `${Math.sin(a) * d}px`);
    drop.style.setProperty('--s', `${(big ? 5 : 4) + Math.random() * 3}px`);
    el.appendChild(drop);
  }
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 700);
};
if (halo && ring && finePointer && !reduce) {
  let current: Element | null = null;
  addEventListener(
    'pointermove',
    (e) => {
      const t = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      halo.style.transform = t;
      ring.style.transform = t;
      const target = (e.target as Element | null)?.closest?.('a[href], button, .visual, [data-halo]') ?? null;
      ring.classList.toggle('is-big', !!target);
      if (target && target !== current) splash(e.clientX, e.clientY);
      current = target;
    },
    { passive: true },
  );
  addEventListener('pointerdown', (e) => splash(e.clientX, e.clientY, true), { passive: true });
  document.addEventListener('pointerleave', () => {
    halo.style.transform = ring.style.transform = 'translate3d(-400px, -400px, 0)';
  });
}

// Boutons magnétiques : le bouton principal se rapproche légèrement de la souris.
if (finePointer && !reduce) {
  document.querySelectorAll<HTMLElement>('.btn-primary').forEach((btn) => {
    btn.classList.add('is-magnet');
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.28;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });
}

// Apparitions en cascade : décale les éléments révélés d'une même grille.
document.querySelectorAll<HTMLElement>('[data-stagger]').forEach((group) => {
  Array.from(group.children).forEach((child, i) => {
    (child as HTMLElement).setAttribute('data-reveal', '');
    (child as HTMLElement).style.setProperty('--delay', `${Math.min(i, 6) * 90}ms`);
  });
});

// Barre de progression + ligne du parcours
const bar = document.querySelector<HTMLElement>('.scroll-progress');
const timeline = document.querySelector<HTMLElement>('[data-timeline]');
const steps = timeline ? Array.from(timeline.querySelectorAll<HTMLElement>('li')) : [];
let ticking = false;
const onScroll = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.setProperty('--progress', String(max > 0 ? scrollY / max : 0));
    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const mid = innerHeight * 0.6;
      const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
      timeline.style.setProperty('--p', reduce ? '1' : p.toFixed(3));
      steps.forEach((li) => li.classList.toggle('is-lit', reduce || li.getBoundingClientRect().top + 24 < mid));
    }
  });
};
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
onScroll();

// Projecteur sur les cartes
document.querySelectorAll<HTMLElement>('.spot').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});

// Jauge-score : anime l'arc et le nombre vers une valeur.
const LEN = 157.08;
export function setGauge(gauge: HTMLElement, value: number, animate = !reduce) {
  const fill = gauge.querySelector<SVGPathElement>('[data-gauge-fill]');
  const num = gauge.querySelector<HTMLElement>('[data-gauge-value]');
  const from = Number(gauge.dataset.current ?? 0);
  gauge.dataset.current = String(value);
  if (fill) fill.style.strokeDashoffset = String(LEN * (1 - value / 100));
  if (!num) return;
  if (!animate) { num.textContent = String(value); return; }
  const t0 = performance.now();
  const frame = (t: number) => {
    const k = Math.min(1, (t - t0) / 1400);
    const e = 1 - Math.pow(1 - k, 3);
    num.textContent = String(Math.round(from + (value - from) * e));
    if (k < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
const gauges = Array.from(document.querySelectorAll<HTMLElement>('[data-gauge]'));
if (!reduce && 'IntersectionObserver' in window) {
  gauges.forEach((g) => {
    const target = Number(g.dataset.value) || 0;
    g.dataset.current = '0';
    const fill = g.querySelector<SVGPathElement>('[data-gauge-fill]');
    if (fill) { fill.style.transition = 'none'; fill.style.strokeDashoffset = String(LEN); fill.getBoundingClientRect(); fill.style.transition = ''; }
    const num = g.querySelector<HTMLElement>('[data-gauge-value]');
    if (num) num.textContent = '0';
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { setGauge(g, Number(g.dataset.target ?? target)); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(g);
  });
}

// Compteurs des chiffres clés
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
    const frame = (t: number) => {
      const k = Math.min(1, (t - t0) / 1400);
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
    entries.forEach((en) => { if (en.isIntersecting) { animateNumbers(en.target); io.unobserve(en.target); } });
  }, { threshold: 0.4 });
  document.querySelectorAll('[data-countup]').forEach((el) => io.observe(el));
}

// Manifeste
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
