/*
 * MOTION LAB — motion plan
 * One master timeline, scrubbed by scroll, drives a fixed stage. Its time is measured in vh of
 * scroll (score.js), so every chapter and every seam sits at a known scroll position. Render loops
 * (CHROME frames, GRAVITY field, LIFE generations, lattice) read that time and draw only when on stage.
 * Load: one intro (≈2 s), no loader. Input: pointer-reactive type and fields, magnetic primary actions,
 * a custom cursor on fine pointers. Reduced motion or no JS: a plain, complete document.
 */
import './styles.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { motion, fine } from './lib/env.js';
import { SCROLL_VH, SCROLL_K, OFFSET, CHAPTERS, stage } from './score.js';
import { initCursor } from './lib/cursor.js';
import { initLive } from './lib/live.js';
import { initHud } from './lib/hud.js';
import { initRoll } from './lib/roll.js';
import { clamp } from './lib/env.js';
import * as hero from './chapters/hero.js';
import * as gravity from './chapters/gravity.js';
import * as life from './chapters/life.js';
import * as play from './chapters/play.js';
import * as outro from './chapters/outro.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
window.__ml = true;

const fonts = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1800))]);

async function boot() {
  const live = initLive();
  if (!motion) return; // the static document is complete on its own
  if (fine) initCursor();

  await fonts;
  document.documentElement.style.setProperty('--total', String(Math.round((SCROLL_VH - OFFSET) * SCROLL_K) + 100));
  history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  const lenis = new Lenis({ lerp: 0.055, wheelMultiplier: 0.65 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  ScrollTrigger.config({ ignoreMobileResize: true });
  live.onToggle((open) => (open ? lenis.stop() : lenis.start()));

  initRoll();
  // scroll velocity bends the big type: a gentle skew that follows how hard you scroll
  const rest = { '.hero-title': -54, '.g-title': -50, '.p-title': -52 };
  Object.entries(rest).forEach(([q, y]) => gsap.set(q, { yPercent: y }));
  const skew = ['.hero-title', '.g-title', '.p-title', '.o-name'].map((q) => gsap.quickTo(q, 'skewY', { duration: 0.6, ease: 'power3' }));
  gsap.ticker.add(() => { const k = clamp(lenis.velocity * 0.06, -4, 4); skew.forEach((f) => f(k)); });

  const chapters = [hero, gravity, life, play, outro];
  const DUR = SCROLL_VH - OFFSET;
  chapters.forEach((c) => c.setup());

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.track', start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true },
    onUpdate: () => { stage.t = tl.time() + OFFSET; },
  });
  // chapters after the hero are written on the absolute scale; this view shifts their positions back by OFFSET
  const shifted = { };
  for (const [m, i] of [['to', 2], ['from', 2], ['set', 2], ['fromTo', 3]]) shifted[m] = (...a) => { a[i] -= OFFSET; tl[m](...a); return shifted; };
  chapters.forEach((c) => c.build(c === hero ? tl : shifted));
  tl.set({}, {}, DUR);
  stage.tl = tl;
  // Render every tween once so elements whose cue is still ahead hold their start state,
  // including after ScrollTrigger invalidates the timeline on refresh.
  const prime = () => { const p = tl.progress(); tl.progress(1, true).progress(0, true).progress(p, true); };
  prime();
  ScrollTrigger.addEventListener('refresh', prime);

  const hud = initHud();
  gsap.ticker.add(() => { chapters.forEach((c) => c.frame(c === hero ? stage.t - OFFSET : stage.t)); hud(); });

  hero.intro();
  // heavy work after the first impression
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
  setTimeout(() => idle(() => life.warm()), 1600);

  stage.goto = (vh) => {
    const s = tl.scrollTrigger;
    lenis.scrollTo(s.start + (Math.max(0, vh - OFFSET) / DUR) * (s.end - s.start), { duration: Math.min(3.2, 1 + Math.abs(vh - stage.t) / 500), easing: (x) => 1 - Math.pow(1 - x, 4) });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('[data-goto]'); if (!a) return;
    const c = CHAPTERS.find((k) => k.id === a.dataset.goto); if (!c) return;
    e.preventDefault(); stage.goto(c.goto);
  });
  ScrollTrigger.refresh();
}
boot();
