/*
 * 03 — LIFE
 * Seam:   cells are born across the screen in a wave from the centre, flash lime and settle to graphite,
 *         wiping GRAVITY away (1030 → 1112vh).
 * Scroll: the word LIFE is written in cells. Scroll is time: each step of scroll is one generation of
 *         B3/S23, so the title erodes into a living colony and rebuilds when you scroll back.
 *         Then the colony dims and the real project rises into a frame beside its plate.
 * Seam:   living cells shrink into the dot lattice of the Playground.
 * Reduced motion: the recorded loop as a still poster, beside the text.
 */
import gsap from 'gsap';
import { dpr, small, clamp, lerp, fine } from '../lib/env.js';

const G = 170;
const st = { wipe: 0, gen: 0, dot: 0 };
let canvas, ctx, cols, rows, cell, S = 1, W = 0, H = 0, gens = [], hash, video, ready = false;
const BG = '#16181b', LIME = [193, 252, 0], DIMDOT = [58, 63, 60];

function seed() {
  const off = document.createElement('canvas'); off.width = cols; off.height = rows;
  const o = off.getContext('2d');
  const lines = W / H < 0.9 ? ['LI', 'FE'] : ['LIFE'];
  let fs = rows * (lines.length > 1 ? 0.3 : 0.5);
  o.font = `900 ${fs}px "Archivo Variable", sans-serif`;
  const tw = Math.max(...lines.map((l) => o.measureText(l).width));
  fs *= Math.min(1, (cols * 0.8) / tw);
  o.font = `900 ${fs}px "Archivo Variable", sans-serif`;
  o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#fff';
  lines.forEach((l, k) => o.fillText(l, cols / 2, rows / 2 + (k - (lines.length - 1) / 2) * fs * 0.86 + fs * 0.04));
  const d = o.getImageData(0, 0, cols, rows).data, g = new Uint8Array(cols * rows);
  for (let i = 0; i < g.length; i++) g[i] = d[i * 4 + 3] > 110 ? 1 : 0;
  return g;
}
function next(a) {
  const b = new Uint8Array(a.length);
  for (let y = 0; y < rows; y++) {
    const u = ((y + rows - 1) % rows) * cols, r = y * cols, dn = ((y + 1) % rows) * cols;
    for (let x = 0; x < cols; x++) {
      const l = (x + cols - 1) % cols, rr = (x + 1) % cols;
      const n = a[u + l] + a[u + x] + a[u + rr] + a[r + l] + a[r + rr] + a[dn + l] + a[dn + x] + a[dn + rr];
      b[r + x] = n === 3 || (n === 2 && a[r + x]) ? 1 : 0; // B3/S23
    }
  }
  return b;
}
function compute() {
  W = innerWidth; H = innerHeight; S = dpr(1.5);
  canvas.width = Math.round(W * S); canvas.height = Math.round(H * S);
  cols = small() ? 64 : 150; cell = W / cols; rows = Math.ceil(H / cell) + 1;
  hash = new Float32Array(cols * rows);
  for (let i = 0; i < hash.length; i++) hash[i] = (Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1;
  gens = [seed()];
  for (let g = 1; g < G; g++) gens.push(next(gens[g - 1]));
  ready = true;
}

function draw() {
  const g = clamp(Math.floor(st.gen), 0, G - 1), cur = gens[g], p1 = gens[Math.max(0, g - 1)], p2 = gens[Math.max(0, g - 2)];
  ctx.setTransform(S, 0, 0, S, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const w = st.wipe, cxm = cols / 2, cym = rows / 2, maxD = Math.hypot(cxm, cym);
  const wiping = w < 1;
  const band = new Path2D(), bg = new Path2D(), alive = new Path2D(), born = new Path2D(), trail = new Path2D();
  const dt = st.dot, r = lerp(cell * 0.47, 1.15, dt), rt = lerp(cell * 0.24, 0, dt);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = y * cols + x, X = x * cell, Y = y * cell;
    if (wiping) {
      const th = (Math.hypot(x - cxm, (y - cym) * 1.15) / maxD) * 0.72 + Math.abs(hash[i]) * 0.2;
      const loc = (w * 1.12 - th) / 0.1;
      if (loc <= 0) continue;
      if (loc < 1) { band.rect(X, Y, cell + 0.6, cell + 0.6); continue; }
      bg.rect(X, Y, cell + 0.6, cell + 0.6);
    }
    const cx = X + cell / 2, cy = Y + cell / 2;
    if (cur[i]) {
      const path = !p1[i] && dt < 0.5 ? born : alive;
      path.moveTo(cx + r, cy); path.arc(cx, cy, r, 0, 6.2832);
    } else if ((p1[i] || p2[i]) && rt > 0.3) { trail.moveTo(cx + rt, cy); trail.arc(cx, cy, rt, 0, 6.2832); }
  }
  if (wiping) { ctx.fillStyle = BG; ctx.fill(bg); ctx.fillStyle = 'rgb(193,252,0)'; ctx.fill(band); }
  const c = LIME.map((v, k) => Math.round(lerp(v, DIMDOT[k], dt)));
  ctx.fillStyle = '#3f5410'; ctx.fill(trail);
  ctx.fillStyle = `rgb(${c})`; ctx.fill(alive);
  ctx.fillStyle = dt < 0.5 ? '#f0ffc2' : `rgb(${c})`; ctx.fill(born);
}

function scramble(mark) {
  const spans = [...mark.querySelectorAll('span')], word = spans.map((s) => s.textContent), G2 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ01';
  let raf = 0;
  mark.addEventListener('pointerenter', () => {
    cancelAnimationFrame(raf); const t0 = performance.now();
    const tick = (t) => {
      let done = true;
      spans.forEach((s, i) => { if (t - t0 < 240 + i * 130) { s.textContent = G2[(Math.random() * G2.length) | 0]; done = false; } else s.textContent = word[i]; });
      if (!done) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  });
}

export function setup() {
  canvas = document.querySelector('.l-grid'); ctx = canvas.getContext('2d');
  video = document.querySelector('.l-film video');
  scramble(document.querySelector('.l-mark'));
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(compute, 150); });
}
export function warm() { if (!ready) compute(); }

export function build(tl) {
  const plate = document.querySelectorAll('.l-plate > *');
  tl.set('.s-life', { autoAlpha: 1, backgroundColor: 'rgba(22,24,27,0)' }, 1028)
    .fromTo(st, { wipe: 0 }, { wipe: 1, duration: 82, ease: 'power1.inOut' }, 1030)
    .set('.s-life', { backgroundColor: BG }, 1112)
    .fromTo(st, { gen: 0 }, { gen: G - 1, duration: 300, ease: 'none' }, 1150)
    // the colony recedes and the real project rises out of the bottom of its frame
    .to('.l-grid', { opacity: 0.22, duration: 40, ease: 'power2.inOut' }, 1330)
    .fromTo('.l-film', { autoAlpha: 1, clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 46, ease: 'power3.out' }, 1352)
    .fromTo('.l-film video', { scale: 1.3, yPercent: 8 }, { scale: 1, yPercent: 0, duration: 60, ease: 'power3.out' }, 1352)
    .set('.l-plate', { autoAlpha: 1 }, 1360)
    .fromTo(plate, { clipPath: 'inset(0% 0% 100% 0%)', y: 30 }, { clipPath: 'inset(0% 0% -20% 0%)', y: 0, duration: 30, ease: 'power3.out', stagger: 5 }, 1362)
    // seam into the Playground
    .to('.l-film', { clipPath: 'inset(0% 0% 100% 0%)', duration: 26, ease: 'power3.in' }, 1470)
    .to(plate, { y: -24, autoAlpha: 0, duration: 18, ease: 'power2.in', stagger: 2 }, 1468)
    .to('.l-grid', { opacity: 0.9, duration: 30, ease: 'power2.inOut' }, 1490)
    .fromTo(st, { dot: 0 }, { dot: 1, duration: 56, ease: 'power2.inOut' }, 1494)
    .to('.s-life', { backgroundColor: '#0d0e0d', duration: 50 }, 1500)
    .set('.s-life', { autoAlpha: 0 }, 1566);
}

export function frame(t) {
  const on = t > 1022 && t < 1570;
  if (on && ready) draw();
  const playing = t > 1340 && t < 1500;
  if (playing && video.paused) video.play().catch(() => {});
  else if (!playing && !video.paused) video.pause();
}
