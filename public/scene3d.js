// Halka 3D (bina library): ghoomte polyhedron aur taare, perspective ke saath. Sirf hero mein.
(() => {
  const phi = 1.618;
  const verts = [[-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0], [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi], [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]];
  const edges = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (Math.abs(Math.hypot(...verts[i].map((v, k) => v - verts[j][k])) - 2) < 0.01) edges.push([i, j]);
  for (const host of document.querySelectorAll('[data-scene]')) {
    const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
    if (!g) continue;
    host.append(canvas);
    const colours = host.dataset.scene.split(',');
    const dots = Array.from({ length: 24 }, (_, i) => [Math.sin(i * 7.3) * 3, Math.cos(i * 3.1) * 1.6, Math.sin(i * 1.7) * 2]);
    let w = 0, h = 0, tx = 0, ty = 0, seen = true, last = 0;
    const size = () => { w = host.clientWidth; h = host.clientHeight; const d = 1; canvas.width = w * d; canvas.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); };
    new ResizeObserver(size).observe(host);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(host);
    addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
    const project = ([x, y, z], a, b) => {
      const x1 = x * Math.cos(a) - z * Math.sin(a), z1 = x * Math.sin(a) + z * Math.cos(a);
      const y1 = y * Math.cos(b) - z1 * Math.sin(b), z2 = y * Math.sin(b) + z1 * Math.cos(b);
      const k = 4 / (6 - z2);
      return [x1 * k, y1 * k, k];
    };
    const draw = (time) => {
      requestAnimationFrame(draw);
      if (!seen || document.hidden || !w || time - last < 40) return; // lagbhag 25 frame/sec kaafi hai
      last = time;
      const t = time / 4000;
      g.clearRect(0, 0, w, h);
      for (const [side, colour] of [[0.1, colours[0]], [0.9, colours[1] || colours[0]]]) {
        const r = Math.min(h, w) * 0.2, cx = w * side, cy = h * (side < 0.5 ? 0.35 : 0.65);
        const p = verts.map((v) => project(v, t * (side < 0.5 ? 1 : -1.3) + tx, 0.5 + Math.sin(t) * 0.4 + ty));
        g.strokeStyle = colour; g.lineWidth = 1.4;
        for (const [i, j] of edges) {
          g.globalAlpha = 0.12 + 0.2 * (p[i][2] + p[j][2] - 1);
          g.beginPath(); g.moveTo(cx + p[i][0] * r, cy + p[i][1] * r); g.lineTo(cx + p[j][0] * r, cy + p[j][1] * r); g.stroke();
        }
      }
      g.fillStyle = colours[0];
      for (const dot of dots) {
        const [x, y, k] = project(dot, t * 0.5 + tx, ty);
        g.globalAlpha = Math.max(0, k - 0.45) * 0.7;
        g.beginPath(); g.arc(w / 2 + x * w * 0.16, h / 2 + y * h * 0.22, k * 1.8, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
    };
    requestAnimationFrame(draw);
  }
})();
