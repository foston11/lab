import gsap from 'gsap';
import { clamp, dpr } from './env.js';

const N = 14, L = 10; // particles, points of history per tail

/**
 * A tiny gravity well. A bright core sits exactly on the pointer while a swarm of particles orbits it on
 * a spring, so speed pulls them into a comet tail and stillness lets them settle. Over links the swarm
 * locks into a ring; over live launchers it opens a lime "Open" disc; a press sends out a shockwave and
 * throws the swarm outward. Drawn on one overlay canvas with difference blending, so it reads on any scene.
 */
export function initCursor() {
  const root = document.querySelector('.cursor');
  const label = root.querySelector('.cu-label');
  const disc = document.createElement('i'); disc.className = 'cu-disc'; root.prepend(disc);
  const cv = document.createElement('canvas'); cv.className = 'cursor-fx'; document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, S = 1;
  const size = () => { W = innerWidth; H = innerHeight; S = dpr(1.5); cv.width = Math.round(W * S); cv.height = Math.round(H * S); };
  size(); addEventListener('resize', size);

  const m = { x: -200, y: -200 }, core = { x: -200, y: -200 };
  const ps = Array.from({ length: N }, (_, i) => ({
    x: -200, y: -200, px: -200, py: -200, vx: 0, vy: 0,
    a: (i / N) * Math.PI * 2, w: (0.7 + (i % 5) * 0.22) * (i % 2 ? 1 : -1),
    r: 12 + (i % 7) * 4.2, e: 0.55 + (i % 4) * 0.15, hot: i % 4 === 0,
  }));
  const hx = new Float32Array(N * L), hy = new Float32Array(N * L);
  const waves = [];
  let shown = false, mode = '', ring = 0, open = 0, press = 0, speed = 0, box = [0, 0, 0, 0];

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    m.x = e.clientX; m.y = e.clientY;
    if (!shown) {
      core.x = m.x; core.y = m.y; ps.forEach((p, i) => { p.x = p.px = m.x; p.y = p.py = m.y; hx.fill(m.x, i * L, i * L + L); hy.fill(m.y, i * L, i * L + L); });
      root.classList.add('on'); cv.classList.add('on'); document.documentElement.classList.add('has-cursor'); shown = true;
    }
  }, { passive: true });
  document.addEventListener('pointerleave', () => { root.classList.remove('on'); cv.classList.remove('on'); document.documentElement.classList.remove('has-cursor'); shown = false; });
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    press = 1; waves.push({ x: m.x, y: m.y, r: 6, a: 1 });
    ps.forEach((p) => { const dx = p.x - m.x || 1, dy = p.y - m.y || 1, d = Math.hypot(dx, dy) || 1; p.vx += (dx / d) * 11; p.vy += (dy / d) * 11; });
  });
  addEventListener('pointerup', () => { press = 0; });
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest?.('[data-cursor], a, button');
    mode = t ? (t.dataset.cursor || 'link') : '';
    root.dataset.mode = mode; label.textContent = mode === 'open' ? 'Open' : '';
  });

  let last = performance.now();
  gsap.ticker.add(() => {
    if (!shown) return;
    const now = performance.now(), dt = Math.min((now - last) / 16.667, 3); last = now;
    // clear last frame's footprint only
    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.clearRect(box[0] - 8, box[1] - 8, box[2] - box[0] + 16, box[3] - box[1] + 16);

    const dx = m.x - core.x, dy = m.y - core.y;
    core.x += dx * 0.55 * dt; core.y += dy * 0.55 * dt;
    speed += (Math.min(Math.hypot(dx, dy) / 40, 1.6) - speed) * 0.12;
    ring += ((mode === 'link' ? 1 : 0) - ring) * 0.14;
    open += ((mode === 'open' ? 1 : 0) - open) * 0.14;
    const pr = 1 - press * 0.35;

    let x0 = core.x - 8, y0 = core.y - 8, x1 = core.x + 8, y1 = core.y + 8;
    ps.forEach((p, i) => {
      p.a += p.w * (0.035 + ring * 0.02) * dt * (1 + speed * 0.6);
      const R = (p.r * (1 + speed * 0.5) * (1 - ring) + 27 * ring + 40 * open) * pr;
      const sq = (1 - ring) * p.e + ring;
      const tx = core.x + Math.cos(p.a) * R, ty = core.y + Math.sin(p.a) * R * sq;
      p.vx += (tx - p.x) * 0.085 * dt; p.vy += (ty - p.y) * 0.085 * dt;
      const damp = Math.pow(0.8, dt); p.vx *= damp; p.vy *= damp;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const o = i * L;
      hx.copyWithin(o, o + 1, o + L); hy.copyWithin(o, o + 1, o + L);
      hx[o + L - 1] = p.x; hy[o + L - 1] = p.y;
    });
    // tails: one batched stroke per age and colour
    ctx.lineCap = 'round';
    for (let k = 1; k < L; k++) {
      const f = k / (L - 1);
      for (let hot = 0; hot < 2; hot++) {
        ctx.strokeStyle = hot ? `rgba(193,252,0,${(0.12 + f * 0.8).toFixed(2)})` : `rgba(255,255,255,${(0.1 + f * 0.7).toFixed(2)})`;
        ctx.lineWidth = (hot ? 0.8 : 0.6) + f * (hot ? 1.7 : 1.3);
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          if (ps[i].hot !== !!hot) continue;
          const o = i * L + k;
          ctx.moveTo(hx[o - 1], hy[o - 1]); ctx.lineTo(hx[o], hy[o]);
        }
        ctx.stroke();
      }
    }
    for (let i = 0; i < N * L; i++) { if (hx[i] < x0) x0 = hx[i]; if (hx[i] > x1) x1 = hx[i]; if (hy[i] < y0) y0 = hy[i]; if (hy[i] > y1) y1 = hy[i]; }
    // core
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(core.x, core.y, 3.2 * (1 - open) * (1 + ring * 0.3) * pr, 0, 6.2832); ctx.fill();
    // shockwaves
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i]; w.r += 4.2 * dt; w.a -= 0.035 * dt;
      if (w.a <= 0) { waves.splice(i, 1); continue; }
      ctx.strokeStyle = `rgba(255,255,255,${w.a})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, 6.2832); ctx.stroke();
      x0 = Math.min(x0, w.x - w.r - 4); x1 = Math.max(x1, w.x + w.r + 4); y0 = Math.min(y0, w.y - w.r - 4); y1 = Math.max(y1, w.y + w.r + 4);
    }
    box = [clamp(x0, 0, W), clamp(y0, 0, H), clamp(x1, 0, W), clamp(y1, 0, H)];

    // lime "Open" disc rides the core (DOM, normal blend)
    disc.style.transform = `translate3d(${core.x}px,${core.y}px,0) scale(${(open * (1 - press * 0.12)).toFixed(3)})`;
    label.style.transform = `translate3d(${core.x}px,${core.y}px,0) translate(-50%,-50%)`;
  });

  // Magnetic pull, used only on the few primary actions.
  document.querySelectorAll('[data-magnetic]').forEach((b) => {
    const xq = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'power3' });
    const yq = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'power3' });
    b.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = b.getBoundingClientRect();
      xq((e.clientX - (r.left + r.width / 2)) * 0.3); yq((e.clientY - (r.top + r.height / 2)) * 0.4);
    });
    b.addEventListener('pointerleave', () => { xq(0); yq(0); });
  });
}
