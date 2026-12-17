import { stage } from '../score.js';

/** Progress hairline under the header. */
export function initHud() {
  const bar = document.querySelector('.hud-progress');
  return () => { bar.style.transform = `scaleX(${(stage.tl ? stage.tl.progress() : 0).toFixed(4)})`; };
}
