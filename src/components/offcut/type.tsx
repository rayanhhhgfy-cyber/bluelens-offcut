"use client";

import { useEffect, useRef } from "react";

/**
 * PRESSURE — letters that swell under the cursor.
 *
 * Archivo is a variable font with a weight axis (100–900) and a width
 * axis (62–125). Each letter reads its distance from the pointer and
 * moves along both axes: thin and condensed far away, black and wide up
 * close. With no pointer (phones, or `auto`), a wave runs through the
 * word on its own.
 *
 * Every letter sits in an equal-width cell, so the word never reflows
 * while its glyphs change shape.
 */
export function Pressure({ text, className = "", auto = false }: { text: string; className?: string; auto?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = Array.from(el.querySelectorAll<HTMLElement>("[data-l]"));
    const cur = letters.map(() => ({ w: 500, s: 90 }));
    const ptr = { x: -9999, y: -9999, on: false };
    const fine = window.matchMedia("(pointer: fine)").matches;

    const move = (e: PointerEvent) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; };
    const leave = () => { ptr.on = false; };
    if (fine && !auto) {
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
    }

    let visible = true, raf = 0;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    const t0 = performance.now();

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const t = (performance.now() - t0) / 1000;
      letters.forEach((l, i) => {
        let k: number; // 0 = far, 1 = right under the pointer
        if (ptr.on) {
          const r = l.getBoundingClientRect();
          const d = Math.hypot(ptr.x - (r.left + r.width / 2), ptr.y - (r.top + r.height / 2));
          k = Math.max(0, 1 - d / (r.width * 2.4));
          k = k * k * (3 - 2 * k);
        } else {
          k = 0.5 + 0.5 * Math.sin(t * 1.7 - i * 0.85);
        }
        const c = cur[i];
        c.w += (150 + 750 * k - c.w) * 0.14;
        c.s += (62 + 63 * k - c.s) * 0.14;
        l.style.fontVariationSettings = `"wght" ${c.w.toFixed(0)}, "wdth" ${c.s.toFixed(1)}`;
      });
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [auto]);

  return (
    <div ref={ref} className={`pressure ${className}`} aria-label={text} role="img">
      {Array.from(text).map((c, i) => (
        <span key={i} data-l aria-hidden>{c}</span>
      ))}
    </div>
  );
}

/**
 * ROLL — a button label whose letters roll up one after another on
 * hover, replaced by a second copy rising from below. Pure CSS; the
 * stagger comes from a per-letter custom property.
 */
export function Roll({ text }: { text: string }) {
  // Arabic letters must stay connected: splitting them into per-letter
  // cells would break the joins. Roll the whole word as one cell instead;
  // the hover roll still works, just without the per-letter stagger.
  // Latin text keeps the original per-letter roll.
  if (/[\u0600-\u06FF]/.test(text)) {
    return (
      <span className="roll" aria-label={text}>
        <span aria-hidden className="roll__cell" style={{ "--i": 0 } as React.CSSProperties}>
          <span>{text}</span>
          <span>{text}</span>
        </span>
      </span>
    );
  }
  return (
    <span className="roll" aria-label={text}>
      {Array.from(text).map((c, i) => (
        <span key={i} aria-hidden className="roll__cell" style={{ "--i": i } as React.CSSProperties}>
          <span>{c === " " ? " " : c}</span>
          <span>{c === " " ? " " : c}</span>
        </span>
      ))}
    </span>
  );
}

/** A ring of text set on a circle. The page turns it with time and scroll speed. */
export function Badge({ text, className = "" }: { text: string; className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} data-badge aria-hidden>
      <defs>
        <path id="badge-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
      </defs>
      <circle cx="100" cy="100" r="98" className="badge__disc" />
      <text className="badge__text">
        <textPath href="#badge-circle" startOffset="0" textLength="486">{text}</textPath>
      </text>
      <circle cx="100" cy="100" r="9" className="badge__dot" />
    </svg>
  );
}

/**
 * ELASTIC — a line of type that stretches toward the cursor.
 *
 * Unlike Pressure, the letters are set normally (no fixed cells), so the
 * line really grows and shrinks: letters near the pointer open up along
 * the width axis and push their neighbours along. Keep the line short
 * enough that it still fits when a few letters are at full width.
 * With no pointer (phones), a slow wave runs through the line.
 */
export function Elastic({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = Array.from(el.querySelectorAll<HTMLElement>("[data-l]"));
    const cur = letters.map(() => 62);
    const ptr = { x: -9999, y: -9999, on: false };
    const fine = window.matchMedia("(pointer: fine)").matches;
    const move = (e: PointerEvent) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; };
    const leave = () => { ptr.on = false; };
    if (fine) {
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
    }
    let visible = true, raf = 0;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    const t0 = performance.now();

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const t = (performance.now() - t0) / 1000;
      const size = parseFloat(getComputedStyle(el).fontSize) || 100;
      // read every position first, then write, so the line is measured once
      const rects = ptr.on ? letters.map((l) => l.getBoundingClientRect()) : null;
      letters.forEach((l, i) => {
        let k: number; // 0 = at rest, 1 = right under the pointer
        if (rects) {
          const r = rects[i];
          const d = Math.hypot(ptr.x - (r.left + r.width / 2), (ptr.y - (r.top + r.height / 2)) * 1.3);
          k = Math.max(0, 1 - d / (size * 1.25));
          k = k * k * (3 - 2 * k);
        } else {
          k = fine ? 0 : 0.5 + 0.5 * Math.sin(t * 1.4 - i * 0.7);
          k *= 0.55;
        }
        cur[i] += (62 + 58 * k - cur[i]) * 0.12;
        l.style.fontVariationSettings = `"wght" 900, "wdth" ${cur[i].toFixed(1)}`;
      });
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <span ref={ref} className={`elastic ${className}`} aria-hidden>
      {Array.from(text).map((c, i) => (
        <span key={i} data-l>{c === " " ? " " : c}</span>
      ))}
    </span>
  );
}
