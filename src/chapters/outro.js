/*
 * 05 — CONTACT
 * Scroll: the name rises from the centre outward through masks; links follow. Lattice stays alive behind.
 * Input:  glyphs widen toward the pointer.
 */
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { kinetic } from '../lib/kinetic.js';

let split, kin;
function fit() {
  const el = document.querySelector('.o-name');
  el.style.fontSize = '100px';
  el.style.fontSize = `${Math.min(innerWidth * 0.86 / el.scrollWidth * 100, innerHeight * 0.36).toFixed(2)}px`;
}
export function setup() {
  fit(); addEventListener('resize', fit);
  split = SplitText.create('.o-name', { type: 'chars', mask: 'chars', charsClass: 'ch' });
  split.masks?.forEach((m) => m.classList.add('mk'));
  kin = kinetic(split.chars, { base: { wdth: 90, wght: 760 }, near: { wdth: 118, wght: 900 }, radius: () => Math.max(160, innerWidth * 0.15) });
  kin.amp = 1;
}
export function build(tl) {
  tl.set('.s-outro', { autoAlpha: 1 }, 2058)
    .from(split.chars, { yPercent: 115, duration: 44, ease: 'expo.out', stagger: { each: 4, from: 'center' } }, 2062)
    .from('.o-links li', { autoAlpha: 0, y: 22, duration: 30, ease: 'power3.out', stagger: 5 }, 2094);
}
export function frame(t) { if (t > 2070) kin.update(performance.now() / 1000); }
