/**
 * Le microbiote en 3D (hero) : une sphère de particules qui tourne lentement,
 * s'incline vers la souris et qu'un anneau de lumière balaie, comme une analyse.
 * Quelques « bactéries » (bâtonnets et coques) gravitent autour.
 * Mise en pause hors écran ; image fixe si l'utilisateur réduit les animations.
 */
type P3 = [number, number, number];

export function initSphere(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const host = canvas.parentElement!;

  // Points de la sphère (répartition de Fibonacci)
  const N = 760;
  const pts: P3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const jitter = 1 + (Math.random() - 0.5) * 0.06;
    pts.push([Math.cos(th) * r * jitter, y * jitter, Math.sin(th) * r * jitter]);
  }
  // Bactéries en orbite
  const bugs = Array.from({ length: 16 }, (_, i) => ({
    a: (i / 16) * Math.PI * 2,
    r: 1.25 + Math.random() * 0.35,
    tilt: (Math.random() - 0.5) * 1.2,
    speed: 0.002 + Math.random() * 0.003,
    rod: Math.random() < 0.5,
    size: 2 + Math.random() * 2.5,
  }));

  let W = 0, H = 0, dpr = 1;
  let rotY = 0.6, tx = 0, ty = 0, mx = 0, my = 0;
  let t = 0, raf = 0, running = false;

  const size = () => {
    const r = host.getBoundingClientRect();
    W = r.width; H = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!running) draw();
  };

  const draw = () => {
    ctx.clearRect(0, 0, W, H);
    const R = Math.min(W, H) * 0.34;
    const cx = W / 2, cy = H / 2;
    tx += (mx - tx) * 0.06; ty += (my - ty) * 0.06;
    const ay = rotY + tx * 0.8, ax = 0.35 + ty * 0.5;
    const sy = Math.sin(ay), cyy = Math.cos(ay), sx = Math.sin(ax), cxx = Math.cos(ax);
    const scan = Math.sin(t * 0.9) * 0.95; // hauteur de l'anneau de balayage (-1..1)

    // halo intérieur
    const g = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 1.25);
    g.addColorStop(0, 'rgba(254,44,119,0.32)');
    g.addColorStop(0.55, 'rgba(254,44,119,0.08)');
    g.addColorStop(1, 'rgba(254,44,119,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2); ctx.fill();

    // orbites
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    [1.32, 1.55].forEach((k, i) => {
      ctx.beginPath();
      ctx.ellipse(cx, cy, R * k, R * k * (0.28 + i * 0.06), -0.35 + tx * 0.2, 0, Math.PI * 2);
      ctx.stroke();
    });

    // points
    for (const [px, py, pz] of pts) {
      let X = px * cyy - pz * sy;
      let Z = px * sy + pz * cyy;
      const Y = py * cxx - Z * sx;
      Z = py * sx + Z * cxx;
      const depth = (Z + 1) / 2; // 0 au fond, 1 devant
      const near = Math.abs(py - scan) < 0.035;
      const persp = 1 + Z * 0.18;
      const sx2 = cx + X * R * persp, sy2 = cy - Y * R * persp;
      const s = near ? 2.6 : 0.8 + depth * 1.6;
      if (near) ctx.fillStyle = 'rgba(254,44,119,0.95)';
      else if (depth > 0.55) ctx.fillStyle = `rgba(254,44,119,${0.25 + depth * 0.55})`;
      else ctx.fillStyle = `rgba(255,255,255,${0.08 + depth * 0.3})`;
      ctx.beginPath(); ctx.arc(sx2, sy2, s / 2 + 0.3, 0, Math.PI * 2); ctx.fill();
    }

    // anneau de balayage
    const yS = cy - scan * R * cxx;
    const rr = Math.sqrt(Math.max(0, 1 - scan * scan)) * R;
    ctx.save();
    ctx.strokeStyle = 'rgba(254,44,119,0.65)';
    ctx.shadowColor = 'rgba(254,44,119,0.6)';
    ctx.shadowBlur = 12;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(cx, yS, rr * 1.04, rr * 0.18, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // bactéries en orbite
    for (const b of bugs) {
      b.a += reduce ? 0 : b.speed;
      const x = Math.cos(b.a) * b.r, z = Math.sin(b.a) * b.r, y = Math.sin(b.a * 2) * 0.15 + b.tilt * 0.4;
      const X = x * cyy - z * sy, Z = x * sy + z * cyy;
      const sx2 = cx + X * R, sy2 = cy - y * R;
      const front = Z > 0;
      ctx.fillStyle = front ? 'rgba(254,44,119,0.85)' : 'rgba(254,44,119,0.3)';
      ctx.strokeStyle = ctx.fillStyle;
      if (b.rod) {
        ctx.save(); ctx.translate(sx2, sy2); ctx.rotate(b.a);
        ctx.lineCap = 'round'; ctx.lineWidth = b.size * 1.4;
        ctx.beginPath(); ctx.moveTo(-b.size * 1.6, 0); ctx.lineTo(b.size * 1.6, 0); ctx.stroke();
        ctx.restore();
      } else {
        ctx.beginPath(); ctx.arc(sx2, sy2, b.size, 0, Math.PI * 2); ctx.fill();
      }
    }
  };

  const loop = () => {
    t += 0.016;
    rotY += 0.0035;
    draw();
    raf = requestAnimationFrame(loop);
  };
  const start = () => { if (!running && !reduce && !document.hidden) { running = true; raf = requestAnimationFrame(loop); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  addEventListener('pointermove', (e) => {
    mx = e.clientX / innerWidth - 0.5;
    my = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  size();
  if ('ResizeObserver' in window) new ResizeObserver(size).observe(host);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop())).observe(host);
  } else start();
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
}
