/** Text-roll hover: the label slides up and an identical one takes its place. Wraps text nodes only. */
export function initRoll() {
  document.querySelectorAll('.act, .o-links a').forEach((el) => {
    const walk = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
    walk.forEach((n) => {
      const t = n.textContent.trim();
      const w = document.createElement('span'); w.className = 'rl';
      const a = document.createElement('span'); a.textContent = t;
      const b = document.createElement('span'); b.textContent = t; b.setAttribute('aria-hidden', 'true');
      w.append(a, b); n.replaceWith(w);
    });
  });
}
