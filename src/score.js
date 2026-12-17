/**
 * The score. Chapters are written on one absolute scale (units = vh of scroll before compression);
 * the master timeline starts OFFSET units in, so the hero hands over to GRAVITY directly.
 */
export const OFFSET = 530;
export const SCROLL_VH = 2200;
/** scroll length per unit of score, in vh: the choreography is unchanged, the page is just much shorter */
export const SCROLL_K = 0.75;

export const CHAPTERS = [{ id: 'hero', goto: 0 }];

/** Shared mutable state: the timeline writes, render loops read (t is on the absolute scale). */
export const stage = { t: OFFSET, p: 0 };
export const within = (a, b) => stage.t >= a && stage.t <= b;
