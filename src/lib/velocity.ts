/**
 * One shared reading of how fast the page is scrolling.
 *
 * Half the motion on this site answers to scroll speed: images bow,
 * letters ripple, headings leave trails. They all read the same number
 * so they move as one. `n` is the smoothed speed, roughly -1.5 … 1.5,
 * positive when scrolling down, and it settles to 0 when the page stops.
 */
export const scroll = { y: 0, v: 0, n: 0 };

let started = false;

export function startVelocity() {
  if (started || typeof window === "undefined") return () => {};
  started = true;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let last = window.scrollY, raf = 0, prev = performance.now();

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((now - prev) / 16.67, 4) || 1; // in 60fps frames
    prev = now;
    const y = window.scrollY;
    const raw = (y - last) / dt; // px per frame
    last = y;
    scroll.y = y;
    // ease toward the raw speed, so a single wheel tick does not snap
    scroll.v += (raw - scroll.v) * Math.min(1, 0.18 * dt);
    scroll.n = reduced ? 0 : Math.max(-1.5, Math.min(1.5, scroll.v / 55));
  };
  raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    started = false;
  };
}
