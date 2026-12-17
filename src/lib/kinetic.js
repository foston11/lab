import { pointer } from './env.js';

/**
 * Variable-font proximity: each glyph widens and gains weight as the pointer nears.
 * axes: { wdth, wght } at rest (base) and at the pointer (near). amp scales the effect.
 */
export function kinetic(chars, { base, near, radius = () => innerWidth * 0.2, ease = 0.11 }) {
  const st = { amp: 0, base: { ...base }, near: { ...near }, chars };
  const f = new Float32Array(chars.length);
  const memo = new Array(chars.length).fill('');
  let centers = [], frame = 0;
  st.measure = () => {
    centers = chars.map((c) => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  };
  st.update = (t, strength = 1) => {
    if (frame++ % 24 === 0 || !centers.length) st.measure();
    const p = pointer(t), R = radius(), k = p.live ? 1 : 0.55;
    for (let i = 0; i < chars.length; i++) {
      const [cx, cy] = centers[i];
      const d2 = (cx - p.x) ** 2 + ((cy - p.y) * 1.4) ** 2;
      const target = Math.exp(-d2 / (2 * R * R)) * st.amp * k * strength;
      f[i] += (target - f[i]) * ease;
      const w = st.base.wdth + (st.near.wdth - st.base.wdth) * f[i];
      const g = st.base.wght + (st.near.wght - st.base.wght) * f[i];
      const s = `"wdth" ${w.toFixed(1)}, "wght" ${g.toFixed(0)}`;
      if (s !== memo[i]) { chars[i].style.fontVariationSettings = s; memo[i] = s; }
    }
  };
  return st;
}
