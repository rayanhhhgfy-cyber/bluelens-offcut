"use client";

import { Fragment, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ABOUT,
  AWARDS,
  BAND,
  BRAND,
  CONTACT,
  FOOTER,
  HERO,
  SERVICES,
  WORK,
} from "@/config";
import { Badge, Elastic, Pressure } from "./type";

gsap.registerPlugin(ScrollTrigger);

/* ── about text ─────────────────────────────────────────────────────────
   Tokens: {n} drops a chip image, *word* is an accent word (hot colour),
   everything else is a plain word. Each word gets a .w span so the
   scroll script can fill it as it is read. Arabic words are never split
   below word level, so the letters stay joined. */
type AboutItem =
  | { kind: "word"; text: string }
  | { kind: "em"; text: string }
  | { kind: "chip"; src: string };

function parseAbout(text: string, chips: string[]): AboutItem[] {
  const raw = text.match(/\{\d+\}|\*[^*]+\*|[^\s]+/g) ?? [];
  const items: AboutItem[] = [];
  for (const tok of raw) {
    if (tok === ".") {
      const prev = items[items.length - 1];
      if (prev && prev.kind !== "chip") prev.text += ".";
      else items.push({ kind: "word", text: "." });
      continue;
    }
    const chip = /^\{(\d+)\}$/.exec(tok);
    if (chip) {
      const src = chips[Number(chip[1])];
      if (src) items.push({ kind: "chip", src });
      continue;
    }
    if (tok.startsWith("*") && tok.endsWith("*") && tok.length > 2) {
      items.push({ kind: "em", text: tok.slice(1, -1) });
      continue;
    }
    items.push({ kind: "word", text: tok });
  }
  return items;
}

/* ── hero ─────────────────────────────────────────────────────────────── */
function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero__meta">
        <span className="label">{BRAND.kind}</span>
        <span className="label">{BRAND.place}</span>
      </div>
      <h1 className="hero__title" aria-label="BLUE LENS KUWAIT">
        {HERO.lines.map((line, i) => (
          <span
            key={line}
            className={`hero__line${i === 0 ? " hero__line--1" : i === 1 ? " hero__line--2" : ""}`}
          >
            <Elastic text={line} />
          </span>
        ))}
      </h1>
      <div className="hero__foot">
        <p className="hero__note">النجاح يبدأ معنا — {HERO.note}</p>
        <a href={HERO.cta.href} className="btn" data-cursor="big">
          {HERO.cta.label}
        </a>
        <span className="label hero__scroll">مرّر للأسفل ↓</span>
      </div>
      <Badge text="BLUE LENS • MARKETING • KUWAIT • " className="hero__badge" />
    </section>
  );
}

/* ── studio / about ───────────────────────────────────────────────────── */
function About() {
  const items = parseAbout(ABOUT.text, ABOUT.chips);
  return (
    <section className="about" id="studio">
      <div className="about__side">
        <span className="label about__no">01</span>
        <span className="label">{ABOUT.label}</span>
      </div>
      <p className="about__text">
        {items.map((it, i) => (
          <Fragment key={i}>
            {i > 0 ? " " : null}
            {it.kind === "chip" ? (
              <span className="chip" style={{ backgroundImage: `url(${it.src})` }} />
            ) : it.kind === "em" ? (
              <em className="w w--hot">{it.text}</em>
            ) : (
              <span className="w">{it.text}</span>
            )}
          </Fragment>
        ))}
      </p>
      <div className="stats">
        {ABOUT.stats.map((s) => (
          <div key={s.label} className="stat">
            <span className="stat__value display">{s.value}</span>
            <span className="label">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── work ─────────────────────────────────────────────────────────────── */
const CARD_LETTERS = ["a", "b", "c", "d", "e", "f"];

function Work() {
  return (
    <section className="section" id="work">
      <div className="head">
        <h2 className="head__title">
          {WORK.title}
          <sup>(06)</sup>
        </h2>
        <span className="label">{WORK.note}</span>
      </div>
      <div className="grid">
        {WORK.projects.map((p, i) => {
          const external = i === WORK.projects.length - 1;
          return (
            <a
              key={p.name}
              href={external ? CONTACT.href : "#contact"}
              {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
              className={`card card--${CARD_LETTERS[i]}`}
              data-hover
            >
              <div className="card__frame">
                <img data-gl-img src={p.img} alt={p.alt} />
              </div>
              <div className="card__info">
                <span className="label card__no">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="card__name">{p.name}</h3>
                <span className="label card__year">{p.year}</span>
                <span className="label card__tag">{p.tag}</span>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}

/* ── band ─────────────────────────────────────────────────────────────── */
function BandRow({ line = false, reverse = false }: { line?: boolean; reverse?: boolean }) {
  const set = [...BAND, ...BAND];
  return (
    <div className={`band__row${line ? " band__row--line" : ""}`}>
      <div className="band__track" data-marquee={reverse ? "rev" : "fwd"}>
        {set.map((w, i) => (
          <span key={i}>
            {w}
            <i>✳</i>
          </span>
        ))}
      </div>
    </div>
  );
}

function Band() {
  return (
    <section className="band" aria-hidden>
      <BandRow />
      <BandRow line reverse />
    </section>
  );
}

/* ── services ─────────────────────────────────────────────────────────── */
function Services() {
  return (
    <section className="section" id="services">
      <div className="head">
        <h2 className="head__title">
          {SERVICES.title}
          <sup>(05)</sup>
        </h2>
        <span className="label">{SERVICES.note}</span>
      </div>
      <div className="stack">
        {SERVICES.items.map((s, i) => (
          <article key={s.name} className="scard" style={{ "--i": i } as React.CSSProperties}>
            <div className="scard__inner">
              <div className="scard__top">
                <span className="label">خدمة {String(i + 1).padStart(2, "0")}</span>
                <span className="scard__no display">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="scard__name">{s.name}</h3>
              <div className="scard__body">
                <p>{s.copy}</p>
                <ul>
                  {s.list.map((li) => (
                    <li key={li} className="label">
                      {li}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="scard__frame">
                <img data-gl-img src={s.img} alt={s.alt} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ── noted / milestones ───────────────────────────────────────────────── */
function Awards() {
  return (
    <section className="section" id="noted">
      <div className="head">
        <h2 className="head__title">
          {AWARDS.title}
          <sup>(04)</sup>
        </h2>
        <span className="label">{AWARDS.note}</span>
      </div>
      <div className="rows">
        {AWARDS.rows.map((r) => (
          <div key={r.award} className="row" data-hover-img={r.img}>
            <span className="label row__year">{r.year}</span>
            <span className="row__award">{r.award}</span>
            <span className="label row__project">{r.project}</span>
            <span className="label row__count">{r.count}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── contact ──────────────────────────────────────────────────────────── */
function Contact() {
  return (
    <section className="cta" id="contact" data-ring>
      <p className="cta__label" style={{ maxWidth: "62ch", marginInline: "auto" }}>
        {CONTACT.label}
      </p>
      <h2 className="cta__title">
        {CONTACT.lines.map((line, i) => (
          <span key={line} className={`cta__line${i === 0 ? " cta__line--1" : ""}`}>
            {line}
          </span>
        ))}
      </h2>
      <div className="cta__strip">
        <div className="band__track" data-marquee="fwd">
          {[...CONTACT.strip, ...CONTACT.strip].map((w, i) => (
            <span key={i}>
              {w}
              <i>✳</i>
            </span>
          ))}
        </div>
      </div>
      <a className="cta__mail" href={CONTACT.href} target="_blank" rel="noreferrer" data-cursor="big">
        <span>{CONTACT.mail}</span>
        <span aria-hidden>↗</span>
      </a>
      <Badge text="BLUE LENS • FREE DIAGNOSIS • " className="cta__badge" />
    </section>
  );
}

/* ── footer ───────────────────────────────────────────────────────────── */
function footerHref(colTitle: string, item: string): string | null {
  if (colTitle === "الوكالة") {
    if (item === "التشخيص") return "#work";
    if (item === "الخدمات") return "#services";
    if (item === "المسيرة") return "#noted";
  }
  if (colTitle === "تواصل") {
    if (item === "bluelensagency.com") return CONTACT.href;
    if (item === "تشخيص مجاني") return "#work";
  }
  return null;
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__cols">
        <div>
          <p className="label footer__dim">{BRAND.name}</p>
          <p>{BRAND.kind}</p>
          <p>{BRAND.place}</p>
        </div>
        {FOOTER.links.map((col) => (
          <div key={col.title}>
            <p className="label footer__dim">{col.title}</p>
            <ul>
              {col.items.map((item) => {
                const href = footerHref(col.title, item);
                return (
                  <li key={item}>
                    {href ? (
                      <a
                        className="footer__link"
                        href={href}
                        {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                      >
                        {item}
                      </a>
                    ) : (
                      <span className="footer__link">{item}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="footer__word">
        <Pressure text="BLUE LENS" />
      </div>
      <p className="label footer__legal">{FOOTER.legal}</p>
    </footer>
  );
}

/* ── scroll motion glue ─────────────────────────────────────────────────
   The prompt ships the chrome, the WebGL stage and the type effects; the
   rest of the page's scroll motion (word fill, marquees, CTA slide,
   badge spin, card stack) is wired here, following what the CSS describes. */
export function Sections() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      // About words fill as they are read (hot words fill in the accent).
      gsap.utils.toArray<HTMLElement>(".about__text .w").forEach((el) => {
        gsap.fromTo(
          el,
          { color: "transparent" },
          {
            color: el.classList.contains("w--hot") ? "#ff4a1c" : "#0d0d0e",
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 88%", end: "top 58%", scrub: true },
          },
        );
      });
      // Band + CTA strip marquees (two identical halves, seamless loop).
      gsap.utils.toArray<HTMLElement>("[data-marquee]").forEach((track) => {
        const rev = track.dataset.marquee === "rev";
        gsap.fromTo(
          track,
          { xPercent: rev ? -50 : 0 },
          { xPercent: rev ? 0 : -50, duration: 22, ease: "none", repeat: -1 },
        );
      });
      // CTA lines slide in from opposite sides until they lock together.
      gsap.utils.toArray<HTMLElement>(".cta__line").forEach((line, i) => {
        gsap.fromTo(
          line,
          { x: i % 2 === 0 ? "25vw" : "-25vw" },
          {
            x: "0vw",
            ease: "none",
            scrollTrigger: { trigger: ".cta", start: "top 85%", end: "top 30%", scrub: true },
          },
        );
      });
      // The ring badges turn slowly.
      gsap.to("[data-badge]", { rotation: 360, duration: 24, ease: "none", repeat: -1 });
      // Service cards shrink a touch as the next one covers them.
      const cards = gsap.utils.toArray<HTMLElement>(".scard");
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        const inner = card.querySelector<HTMLElement>(".scard__inner");
        if (!inner) return;
        gsap.to(inner, {
          scale: 0.94,
          transformOrigin: "50% 0",
          ease: "none",
          scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top top+=120", scrub: true },
        });
      });
      // Stats and section heads rise in.
      gsap.utils.toArray<HTMLElement>(".stat, .head").forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%" },
        });
      });
      const onReady = () => ScrollTrigger.refresh();
      window.addEventListener("offcut:ready", onReady);
      return () => window.removeEventListener("offcut:ready", onReady);
    });
    return () => ctx.revert();
  }, []);

  return (
    <>
      <Hero />
      <About />
      <Work />
      <Band />
      <Services />
      <Awards />
      <Contact />
      <Footer />
    </>
  );
}
