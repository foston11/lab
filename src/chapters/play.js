/*
 * 04 — DIGITAL PLAYGROUND
 * Scroll: "Digital Playground" rises through masks in its own typeface (Bricolage), then steps back
 *         while a deck of the four experiments slides up. Scroll deals the deck: each card is thrown
 *         off to the left in 3D while the next settles. Last, the site's own line, "Scroll is just a
 *         slow drag.", assembles from scattered letters exactly as scroll allows.
 * Input:  the lattice ripples from the pointer and turns lime where displaced; title glyphs gain weight
 *         near it; the deck tilts with the pointer.
 * Reduced motion: title, a grid of the four cards, the line.
 */
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { kinetic } from '../lib/kinetic.js';
import { fine, pointer } from '../lib/env.js';
import { createLattice } from '../lib/lattice.js';

let lat, kin, titleSplit, lineChars, cards, tiltX, tiltY;

export function setup() {
  lat = createLattice(document.querySelector('.p-lattice'));
  titleSplit = SplitText.create('.pt-row', { type: 'chars', mask: 'chars', charsClass: 'ch' });
  titleSplit.masks?.forEach((m) => m.classList.add('mk'));
  kin = kinetic(titleSplit.chars, { base: { wdth: 80, wght: 300 }, near: { wdth: 100, wght: 800 }, radius: () => Math.max(140, innerWidth * 0.14) });
  kin.amp = 1;
  lineChars = SplitText.create('.p-line', { type: 'words,chars', charsClass: 'ch' }).chars;
  cards = [...document.querySelectorAll('.p-card')];
  const deck = document.querySelector('.p-deck');
  gsap.set(deck, { xPercent: -50, yPercent: -50, x: 0, y: 0 });
  cards.forEach((c, i) => gsap.set(c, { zIndex: cards.length - i, rotation: [0, -3, 2.5, -1.5][i], scale: 1 - i * 0.035, y: i * 16 }));
  if (fine) {
    tiltX = gsap.quickTo(deck, 'rotationX', { duration: 1, ease: 'power3' });
    tiltY = gsap.quickTo(deck, 'rotationY', { duration: 1, ease: 'power3' });
  }
}

export function build(tl) {
  const rnd = (i, k) => (Math.sin(i * 91.7 + k * 13.3) * 43758.5453) % 1; // deterministic scatter
  tl.fromTo('.s-play', { autoAlpha: 0 }, { autoAlpha: 1, duration: 30, ease: 'power1.inOut' }, 1532)
    .from(titleSplit.chars, { yPercent: 115, duration: 30, ease: 'power4.out', stagger: 1.6 }, 1560)
    .fromTo('.p-deck', { y: () => innerHeight * 0.85, rotation: 8 }, { y: 0, rotation: 0, duration: 50, ease: 'power3.out' }, 1604)
    .to('.p-title', { opacity: 0.16, scale: 0.94, duration: 30, ease: 'power2.inOut' }, 1622);
  const k = cards.length;
  for (let i = 0; i < k - 1; i++) {
    const at = 1676 + i * 58;
    tl.to(cards[i], { x: () => -innerWidth * 1.05, y: -50, rotation: -16, rotationY: 28, duration: 44, ease: 'power2.in' }, at);
    for (let j = i + 1; j < k; j++) tl.to(cards[j], { rotation: j === i + 1 ? 0 : [0, -3, 2.5, -1.5][j] * 0.6, scale: 1 - (j - i - 1) * 0.035, y: (j - i - 1) * 16, duration: 40, ease: 'power3.out' }, at + 6);
  }
  tl.to('.p-deck', { y: () => -innerHeight * 0.95, rotation: 5, duration: 36, ease: 'power2.in' }, 1850)
    .to(titleSplit.chars, { yPercent: -115, duration: 26, ease: 'power3.in', stagger: 1 }, 1852)
    .fromTo(lineChars, {
      x: (i) => rnd(i, 1) * innerWidth * 0.8, y: (i) => rnd(i, 2) * innerHeight * 0.7, rotation: (i) => rnd(i, 3) * 180, autoAlpha: 0,
    }, { x: 0, y: 0, rotation: 0, autoAlpha: 1, duration: 60, ease: 'power3.out', stagger: { amount: 34, from: 'random' } }, 1884)
    .set('.p-plate', { autoAlpha: 1 }, 1980)
    .fromTo('.p-plate > *', { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 22, ease: 'power3.out', stagger: 4 }, 1982)
    .to(['.p-line', '.p-plate'], { yPercent: -40, autoAlpha: 0, duration: 24, ease: 'power2.in' }, 2040);
}

export function frame(t) {
  if (t < 1520) return;
  lat.draw(performance.now() / 1000);
  if (t < 1640) kin.update(performance.now() / 1000);
  if (tiltX && t > 1600 && t < 1890) {
    const p = pointer();
    tiltY(p.live ? (p.x / innerWidth - 0.5) * 12 : 0); tiltX(p.live ? -(p.y / innerHeight - 0.5) * 9 : 0);
  }
}
