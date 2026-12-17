/*
 * 00 — INDEX
 * Load:   MOTION rises out of its masks while every glyph breathes from condensed to wide;
 *         LAB drops in against it.
 * Input:  glyphs swell toward the pointer (wdth + wght).
 * Scroll: the type sinks back into its masks while GRAVITY takes over.
 * Reduced motion: the static document, no intro, no proximity.
 */
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { kinetic } from '../lib/kinetic.js';
import { createLattice } from '../lib/lattice.js';

let split, kin, lat;
const $ = (s) => document.querySelector(s);

function fitTitle() {
  const word = $('.ht-a .ht-word'), title = $('.hero-title');
  title.style.setProperty('--ht', '100px');
  const w = word.getBoundingClientRect().width;
  const avail = title.getBoundingClientRect().width;
  title.style.setProperty('--ht', `${Math.min(100 * avail * 0.96 / w, innerHeight * 0.34).toFixed(2)}px`);
}

export function setup() {
  fitTitle();
  addEventListener('resize', () => { split && fitTitle(); });
  lat = createLattice($('.h-lattice'), { dot: '#232628', radius: 210, push: 2.6 });
  split = SplitText.create('.ht-word', { type: 'chars', mask: 'chars', charsClass: 'ch' });
  split.masks?.forEach((m) => m.classList.add('mk'));
  kin = kinetic(split.chars, { base: { wdth: 62, wght: 300 }, near: { wdth: 125, wght: 900 }, radius: () => Math.max(160, innerWidth * 0.16) });
}

export function intro() {
  const charsA = split.chars.filter((c) => c.closest('.ht-a'));
  const charsB = split.chars.filter((c) => c.closest('.ht-b'));
  gsap.set('.s-hero', { autoAlpha: 1 });
  gsap.set('.h-lattice', { autoAlpha: 0 });
  const tl = gsap.timeline({ delay: 0.05, onComplete: () => $('.veil')?.remove() });
  tl.to('.veil', { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.15, ease: 'expo.inOut' }, 0)
    .from(charsA, { yPercent: 112, rotation: 6, duration: 1.5, ease: 'expo.out', stagger: 0.06 }, 0.55)
    .from(charsB, { yPercent: -112, rotation: -6, duration: 1.5, ease: 'expo.out', stagger: { each: 0.08, from: 'end' } }, 0.75)
    .fromTo(kin.base, { wdth: 62, wght: 260 }, { wdth: 100, wght: 800, duration: 2, ease: 'power3.inOut' }, 0.55)
    .to('.h-lattice', { autoAlpha: 1, duration: 1.6, ease: 'power2.out' }, 1.2)
    .from(['.hero-cue', '.hud'], { autoAlpha: 0, duration: 0.9, ease: 'power2.out' }, 1.6)
    .to(kin, { amp: 1, duration: 1.2, ease: 'power2.out' }, 1.5);
}

export function build(tl) {
  const charsA = split.chars.filter((c) => c.closest('.ht-a'));
  const charsB = split.chars.filter((c) => c.closest('.ht-b'));
  // the two lines pull apart as the letters fall out of their masks; GRAVITY irises open beneath (gravity.js)
  tl.to('.ht-a', { xPercent: -12, duration: 60, ease: 'power1.in' }, 0)
    .to('.ht-b', { xPercent: 12, duration: 60, ease: 'power1.in' }, 0)
    .fromTo('.h-lattice', { autoAlpha: 1 }, { autoAlpha: 0, duration: 36, ease: 'power2.in', immediateRender: false }, 4)
    .to('.hero-cue', { autoAlpha: 0, y: -18, duration: 16, ease: 'power2.in' }, 0)
    .to(charsA, { yPercent: -112, rotation: (i) => (i % 2 ? 9 : -9), duration: 32, ease: 'power3.in', stagger: { each: 3, from: 'center' } }, 6)
    .to(charsB, { yPercent: 112, rotation: (i) => (i % 2 ? -9 : 9), duration: 32, ease: 'power3.in', stagger: { each: 4, from: 'edges' } }, 10)
    .set('.s-hero', { autoAlpha: 0 }, 70);
}

export function frame(t) {
  if (t < 75) lat.draw(performance.now() / 1000);
  if (t < 60) kin.update(performance.now() / 1000, 1 - t / 60);
}
