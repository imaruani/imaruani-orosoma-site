/**
 * Fond animé du hero : un « microbiote » de particules (coques et bâtonnets)
 * reliées entre elles, qui s'écartent du curseur.
 * Mis en pause hors écran ; image fixe si l'utilisateur réduit les animations.
 */
type P = { x: number; y: number; vx: number; vy: number; r: number; rod: boolean; a: number; spin: number; c: string };

const COLORS = ['254,44,119', '249,160,190', '254,44,119', '255,140,180'];

export function initMicrobiome(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  const host = canvas.parentElement;
  if (!ctx || !host) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, dpr = 1;
  let parts: P[] = [];
  const mouse = { x: -9999, y: -9999 };
  let running = false;
  let raf = 0;

  const rand = (a: number, b: number) => a + Math.random() * (b - a);

  const resize = () => {
    const rect = host.getBoundingClientRect();
    w = rect.width; h = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.max(22, Math.min(90, Math.round((w * h) / (w < 640 ? 24000 : 15000))));
    parts = Array.from({ length: n }, () => ({
      x: rand(0, w), y: rand(0, h),
      vx: rand(-0.25, 0.25), vy: rand(-0.25, 0.25),
      r: rand(1.6, 4.2), rod: Math.random() < 0.35, a: rand(0, Math.PI), spin: rand(-0.004, 0.004),
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));
    if (!running) draw();
  };

  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    const max = 120;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      for (let j = i + 1; j < parts.length; j++) {
        const q = parts[j];
        const dx = p.x - q.x, dy = p.y - q.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < max * max) {
          const d = Math.sqrt(d2);
          ctx.strokeStyle = `rgba(254,44,119,${0.12 * (1 - d / max)})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    }
    for (const p of parts) {
      ctx.fillStyle = `rgba(${p.c},0.4)`;
      if (p.rod) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a);
        ctx.strokeStyle = `rgba(${p.c},0.35)`; ctx.lineWidth = p.r * 1.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-p.r * 2.2, 0); ctx.lineTo(p.r * 2.2, 0); ctx.stroke();
        ctx.restore();
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    }
  };

  const step = () => {
    for (const p of parts) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 150 * 150 && d2 > 0.01) {
        const d = Math.sqrt(d2);
        const f = (1 - d / 150) * 0.6;
        p.vx += (dx / d) * f; p.vy += (dy / d) * f;
      }
      p.vx *= 0.96; p.vy *= 0.96;
      p.vx += rand(-0.02, 0.02); p.vy += rand(-0.02, 0.02);
      const sp = Math.hypot(p.vx, p.vy);
      if (sp < 0.12) { p.vx *= 1.4; p.vy *= 1.4; }
      p.x += p.vx; p.y += p.vy; p.a += p.spin;
      if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
      if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;
    }
    draw();
    raf = requestAnimationFrame(step);
  };

  const start = () => { if (!running && !reduce && !document.hidden) { running = true; raf = requestAnimationFrame(step); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  host.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  host.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });

  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(host);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop())).observe(host);
  } else start();
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
}
