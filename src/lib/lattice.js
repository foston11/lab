import { dpr, pointer } from './env.js';

/**
 * A dot lattice that ripples away from the pointer and turns lime where it has been displaced.
 * Shared by the hero and the Playground. With no live pointer a phantom drifts across it.
 */
export function createLattice(canvas, { dot = '#3a3f3c', hot = '#c1fc00', radius = 180, push = 2.2 } = {}) {
  const ctx = canvas.getContext('2d');
  let S = 1, W = 0, H = 0, n = 0, gap = 26, bx, by, ox, oy, vx, vy;

  function resize() {
    W = innerWidth; H = innerHeight; S = dpr(1.5);
    canvas.width = Math.round(W * S); canvas.height = Math.round(H * S);
    gap = W < 700 ? 22 : 26;
    const c = Math.ceil(W / gap) + 1, r = Math.ceil(H / gap) + 1; n = c * r;
    bx = new Float32Array(n); by = new Float32Array(n); ox = new Float32Array(n); oy = new Float32Array(n); vx = new Float32Array(n); vy = new Float32Array(n);
    const x0 = (W - (c - 1) * gap) / 2, y0 = (H - (r - 1) * gap) / 2;
    for (let j = 0, i = 0; j < r; j++) for (let k = 0; k < c; k++, i++) { bx[i] = x0 + k * gap; by[i] = y0 + j * gap; }
  }
  resize(); addEventListener('resize', resize);

  function draw(t) {
    const p = pointer(t), R = Math.min(radius, W * 0.24), R2 = R * R, str = p.live ? 1 : 0.4;
    ctx.setTransform(S, 0, 0, S, 0, 0); ctx.clearRect(0, 0, W, H);
    const dim = new Path2D(), lit = new Path2D();
    for (let i = 0; i < n; i++) {
      const x = bx[i] + ox[i], y = by[i] + oy[i], dx = x - p.x, dy = y - p.y, d2 = dx * dx + dy * dy;
      if (d2 < R2 && d2 > 1) { const d = Math.sqrt(d2), f = (1 - d / R) ** 2 * push * str; vx[i] += (dx / d) * f; vy[i] += (dy / d) * f; }
      vx[i] = (vx[i] - ox[i] * 0.05) * 0.87; vy[i] = (vy[i] - oy[i] * 0.05) * 0.87;
      ox[i] += vx[i]; oy[i] += vy[i];
      const m = Math.abs(ox[i]) + Math.abs(oy[i]), r = 0.95 + Math.min(m * 0.07, 2.1);
      const path = m > 8 ? lit : dim; path.moveTo(x + r, y); path.arc(x, y, r, 0, 6.2832);
    }
    ctx.fillStyle = dot; ctx.fill(dim); ctx.fillStyle = hot; ctx.fill(lit);
  }
  return { draw };
}
