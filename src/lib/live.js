import gsap from 'gsap';
import { reduced } from './env.js';

const PROJECTS = {
  gravity: { name: 'GRAVITY', url: 'https://foston11.github.io/gravity/' },
  life: { name: 'LIFE', url: 'https://foston11.github.io/life/' },
  playground: { name: 'DIGITAL PLAYGROUND', url: 'https://foston11.github.io/portfolio/' },
};

/**
 * Full-screen live project. The overlay grows out of the chapter's own media
 * (a shared-element clip from its rect), runs the real site in an iframe,
 * and closes back into the same rect.
 */
export function initLive() {
  const root = document.querySelector('.live'), iframe = root.querySelector('iframe');
  const nameEl = root.querySelector('.live-name'), ext = root.querySelector('.live-ext');
  const close = root.querySelector('.live-close'), load = root.querySelector('.live-load');
  const main = document.querySelector('main'), hud = document.querySelector('.hud');
  const subs = [];
  let origin = null, trigger = null, isOpen = false;

  const rectInset = (el) => {
    const r = el?.getBoundingClientRect();
    if (!r || r.width < 2 || r.bottom < 0 || r.top > innerHeight) return `inset(${innerHeight / 2}px 0px ${innerHeight / 2}px 0px)`;
    return `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px)`;
  };

  function open(key, from, btn) {
    const p = PROJECTS[key]; if (!p || isOpen) return;
    isOpen = true; origin = from; trigger = btn;
    nameEl.textContent = p.name; ext.href = p.url; iframe.title = `${p.name}, running live`;
    root.hidden = false; main.inert = true; hud.inert = true;
    document.documentElement.classList.add('live-open');
    load.classList.add('on');
    iframe.onload = () => load.classList.remove('on');
    iframe.src = p.url;
    subs.forEach((f) => f(true));
    if (reduced) gsap.set(root, { clipPath: 'none' });
    else {
      gsap.fromTo(root, { clipPath: rectInset(from) }, { clipPath: 'inset(0px 0px 0px 0px)', duration: 1, ease: 'expo.inOut', clearProps: 'clipPath' });
      gsap.from(root.querySelectorAll('.live-bar > *'), { yPercent: 120, duration: 0.7, ease: 'expo.out', stagger: 0.06, delay: 0.55 });
    }
    close.focus({ preventScroll: true });
  }

  function shut() {
    if (!isOpen) return;
    isOpen = false;
    const done = () => {
      root.hidden = true; iframe.onload = null; iframe.src = 'about:blank'; load.classList.remove('on');
      main.inert = false; hud.inert = false;
      document.documentElement.classList.remove('live-open');
      subs.forEach((f) => f(false));
      trigger?.focus({ preventScroll: true });
    };
    if (reduced) return done();
    gsap.fromTo(root, { clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: rectInset(origin), duration: 0.65, ease: 'power3.in', onComplete: done });
  }

  close.addEventListener('click', shut);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-live]'); if (!b) return;
    e.preventDefault();
    const from = (b.dataset.liveFrom && document.querySelector(b.dataset.liveFrom)) || b;
    open(b.dataset.live, from, b);
  });
  return { onToggle: (f) => subs.push(f) };
}
