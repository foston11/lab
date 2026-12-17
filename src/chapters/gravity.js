/*
 * 02 — GRAVITY
 * Seam:   CHROME's closing circle becomes the first system's disc; the scene fades in around it.
 * Scroll: the title's letters fall into place, each landing with a short squash (the page's one
 *         physical overshoot, because this chapter is about mass). Six systems ride an orbit track:
 *         moving sideways, dipping on an arc, rolling as they travel, smaller with distance.
 *         The last one, Supernova, swells until LIFE's cells wipe over it.
 * Input:  a live particle disk orbits the centre; the pointer is a second mass. Letters lean toward it.
 * Reduced motion: a grid of the six discs.
 */
import gsap from 'gsap';
import { dpr, fine, pointer, small, clamp } from '../lib/env.js';

const st = { gp: 0, spread: 0, boom: 0, field: 0 };
let orbs, discs, imgs, caps, chars, inners, canvas, ctx, D = 400, W = 0, H = 0, S = 1;
let px, py, vx, vy, n = 0, GM = 1, M = 1, lastT = 0, leanX = [], leanY = [];

function fitTitle() {
  const t = document.querySelector('.g-title');
  t.style.setProperty('--gt', '100px');
  const r = document.createRange(); r.selectNodeContents(t);
  const w = r.getBoundingClientRect().width;
  t.style.setProperty('--gt', `${Math.min(100 * innerWidth * 0.9 / w, innerHeight * 0.42).toFixed(2)}px`);
}

function splitTitle() {
  const t = document.querySelector('.g-title');
  const parts = [];
  t.childNodes.forEach((node) => {
    const lime = node.nodeType === 1;
    for (const c of node.textContent) parts.push(`<span class="ch${lime ? ' lime' : ''}" aria-hidden="true"><span class="ci">${lime ? `<em>${c}</em>` : c}</span></span>`);
  });
  t.innerHTML = parts.join('');
  chars = [...t.querySelectorAll('.ch')];
  inners = chars.map((c) => c.firstElementChild);
}

function resize() {
  W = innerWidth; H = innerHeight; S = dpr(1.5);
  canvas.width = Math.round(W * S); canvas.height = Math.round(H * S);
  D = discs[0].offsetWidth;
  M = Math.min(W, H);
  GM = (0.42 * M) ** 2 * 0.3 * M;
  n = fine && !small() ? 1500 : 650;
  px = new Float32Array(n); py = new Float32Array(n); vx = new Float32Array(n); vy = new Float32Array(n);
  for (let i = 0; i < n; i++) spawn(i);
  fitTitle();
}
function spawn(i) {
  const r = M * (0.17 + Math.pow(Math.random(), 0.9) * 0.75), a = Math.random() * Math.PI * 2;
  const eps = 0.04 * M, v = Math.sqrt(GM * r * r / Math.pow(r * r + eps * eps, 1.5)) * (1 + (Math.random() - 0.5) * 0.1);
  px[i] = W / 2 + Math.cos(a) * r; py[i] = H / 2 + Math.sin(a) * r;
  vx[i] = -Math.sin(a) * v; vy[i] = Math.cos(a) * v;
}

function step(dt, t) {
  const p = pointer(t), cx = W / 2, cy = H / 2, e1 = (0.04 * M) ** 2, e2 = (0.05 * M) ** 2;
  const pull = p.live && fine ? GM * 0.55 : 0;
  const v0 = Math.sqrt(GM / (0.35 * M));
  ctx.setTransform(S, 0, 0, S, 0, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(0, 0, W, H);
  const cold = new Path2D(), mid = new Path2D(), hot = new Path2D();
  for (let i = 0; i < n; i++) {
    let dx = cx - px[i], dy = cy - py[i], r2 = dx * dx + dy * dy + e1, f = GM / (r2 * Math.sqrt(r2));
    let ax = dx * f, ay = dy * f;
    if (pull) { dx = p.x - px[i]; dy = p.y - py[i]; r2 = dx * dx + dy * dy + e2; f = pull / (r2 * Math.sqrt(r2)); ax += dx * f; ay += dy * f; }
    vx[i] += ax * dt; vy[i] += ay * dt; px[i] += vx[i] * dt; py[i] += vy[i] * dt;
    const ox = px[i] - cx, oy = py[i] - cy;
    if (ox * ox + oy * oy < (0.05 * M) ** 2 || Math.abs(ox) > W || Math.abs(oy) > H) { spawn(i); continue; }
    const sp = Math.hypot(vx[i], vy[i]) / v0;
    (sp < 0.85 ? cold : sp < 1.35 ? mid : hot).rect(px[i], py[i], 1.4, 1.4);
  }
  ctx.fillStyle = '#4e5b6c'; ctx.fill(cold);
  ctx.fillStyle = '#d9ddd6'; ctx.fill(mid);
  ctx.fillStyle = '#c1fc00'; ctx.fill(hot);
}

export function setup() {
  canvas = document.querySelector('.g-field'); ctx = canvas.getContext('2d');
  orbs = [...document.querySelectorAll('.g-orb')];
  discs = orbs.map((o) => o.querySelector('.g-disc'));
  imgs = orbs.map((o) => o.querySelector('img'));
  caps = orbs.map((o) => o.querySelector('p'));
  splitTitle();
  resize(); addEventListener('resize', resize);
  if (fine) {
    leanX = inners.map((el) => gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }));
    leanY = inners.map((el) => gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }));
  }
}

export function build(tl) {
  const order = [3, 0, 5, 1, 6, 2, 4]; // fixed fall order: deterministic in both scroll directions
  tl.set('.s-gravity', { autoAlpha: 1 }, 566)
    .fromTo('.s-gravity', { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(80% at 50% 50%)', duration: 46, ease: 'power3.inOut', immediateRender: false }, 566)
    .set('.s-gravity', { clipPath: 'none' }, 613)
    .fromTo(st, { field: 0 }, { field: 1, duration: 60, ease: 'power2.out' }, 590)
    .fromTo(st, { spread: 0 }, { spread: 1, duration: 60, ease: 'power3.out' }, 612)
    .fromTo(st, { gp: 0 }, { gp: 1, duration: 330, ease: 'none' }, 668)
    .fromTo(st, { boom: 0 }, { boom: 1, duration: 62, ease: 'power2.in' }, 1000)
    .to(st, { field: 0, duration: 40, ease: 'power2.in' }, 1000);
  chars.forEach((c, i) => {
    const at = 598 + order[i % order.length] * 5;
    tl.from(c, { y: () => -innerHeight * 1.1, duration: 30, ease: 'power3.in' }, at)
      .fromTo(c, { scaleY: 0.7, scaleX: 1.14, transformOrigin: '50% 100%' }, { scaleY: 1, scaleX: 1, duration: 18, ease: 'power3.out', immediateRender: false }, at + 30);
  });
  tl.to(chars, { y: () => innerHeight * 0.7, rotation: (i) => ((i * 37) % 11 - 5) * 8, autoAlpha: 0, duration: 34, ease: 'power2.in', stagger: { each: 3, from: 'center' } }, 1004);
  // plate: lines slide in from the left edge, then fall away before the boom
  const plate = document.querySelectorAll('.g-plate > *');
  tl.fromTo(plate, { x: -40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 22, ease: 'power3.out', stagger: 4 }, 676)
    .to(plate, { x: -30, autoAlpha: 0, duration: 14, ease: 'power2.in', stagger: 2 }, 968)
    .set('.s-gravity', { autoAlpha: 0 }, 1112);
}

export function frame(t) {
  if (t < 566 || t > 1115) return;
  const now = performance.now() / 1000, dt = Math.min(1 / 30, now - lastT || 1 / 60); lastT = now;
  // orbit track
  const gap = D * (small() ? 1.1 : 1.24), last = orbs.length - 1;
  for (let i = 0; i <= last; i++) {
    const off = i - st.gp * last;
    let x = off * gap + (i > 0 ? (1 - st.spread) * W * 0.9 : 0);
    const ax = Math.abs(x) / W;
    let s = 1 - Math.min(ax, 1.3) * 0.42;
    const y = (x / W) ** 2 * H * (small() ? 0.3 : 0.62);
    let o = 1;
    if (i === last) s *= 1 + st.boom * 5.5; else o = 1 - st.boom;
    orbs[i].style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(4)})`;
    orbs[i].style.opacity = o.toFixed(3);
    orbs[i].style.zIndex = String(100 - Math.round(Math.abs(off) * 10));
    orbs[i].classList.toggle('is-center', Math.abs(off) < 0.5);
    imgs[i].style.transform = `rotate(${(-off * 62 + (i === last ? st.boom * 40 : 0)).toFixed(2)}deg)`;
    caps[i].style.opacity = (clamp(1 - Math.abs(off) * 1.7) * (1 - st.boom)).toFixed(3);
  }
  // live field
  canvas.style.opacity = st.field.toFixed(3);
  if (st.field > 0.01) step(dt, now);
  // letters lean toward the pointer mass
  if (leanX.length) {
    const p = pointer(now), R = W * 0.22;
    chars.forEach((c, i) => {
      const r = c.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = p.x - cx, dy = p.y - cy, f = p.live ? Math.exp(-(dx * dx + dy * dy) / (2 * R * R)) : 0;
      leanX[i](dx * f * 0.16); leanY[i](dy * f * 0.16);
    });
  }
}
