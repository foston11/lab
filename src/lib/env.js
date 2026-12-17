export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fine = matchMedia('(pointer: fine)').matches;
export const motion = document.documentElement.classList.contains('motion');
export const small = () => innerWidth <= 760;
export const dpr = (cap = 2) => Math.min(window.devicePixelRatio || 1, cap);

/** Pointer shared by every interactive layer. Touch devices get a slow phantom so fields never die. */
const ptr = { x: innerWidth / 2, y: innerHeight / 2, last: -1e9, down: false };
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || ptr.down) { ptr.x = e.clientX; ptr.y = e.clientY; ptr.last = performance.now(); } }, { passive: true });
addEventListener('pointerdown', (e) => { ptr.down = e.pointerType !== 'mouse'; ptr.x = e.clientX; ptr.y = e.clientY; ptr.last = performance.now(); }, { passive: true });
addEventListener('pointerup', () => { ptr.down = false; }, { passive: true });
addEventListener('pointercancel', () => { ptr.down = false; }, { passive: true });
document.addEventListener('pointerleave', () => { ptr.last = -1e9; });

export function pointer(time = performance.now() / 1000) {
  const live = performance.now() - ptr.last < (fine ? 6000 : 1600);
  if (live) return { x: ptr.x, y: ptr.y, live: true };
  return {
    x: innerWidth * (0.5 + 0.34 * Math.sin(time * 0.31)),
    y: innerHeight * (0.48 + 0.26 * Math.sin(time * 0.43 + 1.2)),
    live: false,
  };
}
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
