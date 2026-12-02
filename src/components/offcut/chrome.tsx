"use client";

import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { BRAND, NAV } from "@/config";
import { Roll } from "./type";

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);

/** Lenis smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync. */
export function Smooth() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.1, anchors: true });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return null;
}

/** The curtain: the name decodes itself while a counter runs, then the sheet splits open. */
export function Loader() {
  const [gone, setGone] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const o = { v: 0 };
    const ready = () => {
      (window as unknown as { __offcutReady?: boolean }).__offcutReady = true;
      window.dispatchEvent(new Event("offcut:ready"));
    };
    const tl = gsap.timeline({ onComplete: () => setGone(true) });
    if (reduced) {
      tl.add(ready).set(sheet.current, { autoAlpha: 0 });
    } else {
      tl.to(word.current, { duration: 1.25, scrambleText: { text: BRAND.name, chars: "upperCase", speed: 0.4 } }, 0)
        .to(o, {
          v: 100, duration: 1.35, ease: "power2.inOut",
          onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(o.v)).padStart(3, "0"); },
        }, 0)
        .add(ready)
        .to(sheet.current, { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: "expo.inOut" });
    }
    return () => { tl.kill(); };
  }, []);

  if (gone) return null;
  return (
    <div ref={sheet} className="loader" aria-hidden>
      <span ref={word} className="loader__word display">·····</span>
      <div className="loader__foot">
        <span className="label">{BRAND.kind}</span>
        <span ref={num} className="label">000</span>
      </div>
    </div>
  );
}

export function Nav() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 60);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`nav ${solid ? "is-solid" : ""}`}>
      <a href="#top" className="nav__brand display">{BRAND.name}</a>
      <nav className="nav__links">
        {NAV.links.map((l) => (
          <a key={l.label} href={l.href} className="label nav__link"><Roll text={l.label} /></a>
        ))}
      </nav>
      <a href={NAV.cta.href} className="btn btn--small" data-cursor="big"><Roll text={NAV.cta.label} /></a>
    </header>
  );
}

/** A dot that follows the pointer and swells over anything marked data-cursor. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = dot.current!;
    el.style.display = "block";
    const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
    const move = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      el.classList.toggle("is-big", !!(e.target as HTMLElement).closest?.("[data-cursor]"));
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return <div ref={dot} className="cursor" aria-hidden />;
}
