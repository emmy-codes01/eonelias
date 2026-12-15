// Home.jsx — route "/"  ·  Clean, editorial layout: hero → work preview → services → about → process → kind words → contact → game
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion, useScroll } from "motion/react";
import Layout, { Glass, Magnetic, spring, haptic, EMAIL } from "./Layout";
import { PROJECTS } from "../Projects";
import PHOTO from "../assets/images/pfp2.PNG"; // path is relative to this file

/* ───────────── DATA ───────────── */

const PREVIEW_COUNT = 4; // how many projects show on the home page

const SERVICES = [
  ["Brand Strategy", "Research, market positioning, audience definition, brand messaging and a clear direction for how your business should compete and be perceived."],
  ["Brand Identity & Design", "Strategic visual identity development, art direction and cohesive design systems. From identity elements to digital and physical applications, every design decision serves the brand and its audience."],
  ["Creative Direction", "Creative concepts and execution for campaigns, product launches, advertising and brand communications. Turning business objectives into creative work that captures attention and drives engagement."],
  ["Brand Communications", "Developing your brand’s voice, messaging and visual communication across websites, presentations, social media and other customer touchpoints. Making sure your business communicates clearly and consistently."],
];

const PROCESS = [
  ["DISCOVERY CALL", "We start with the business. Its market, audience, competitors, objectives and challenges. I get a clear understanding of where the company stands, where it wants to go and what the brand needs to achieve."],
  ["DEEP DIVE", "I define the brand’s positioning, value proposition, messaging and direction. Every decision is grounded in the business, its audience and the space it wants to own in the market."],
  ["DEIGN", "This is where the defined strategy takes visual form. I develop a distinctive visual identity and design system engineered around the target audience, market context and brand positioning. From visual language and art direction to digital applications, every element works together to create a consistent and recognisable brand experience."],
  ["PROJECT DELIVERY / HANDOFF", "I bring everything together into a complete brand system: guidelines, design assets, practical applications and rollout support. The goal is to give your team the tools and direction to communicate consistently and put the brand to work across every customer touchpoint.Then I stay close while your brand meets the real world."],
];

// PLACEHOLDER quotes — replace with real testimonials before launch.
const QUOTES = [
  { q: "Elias gave us a position we could defend in every room. Fundraising conversations got shorter and sharper.", n: "Founder name", r: "CEO, Company" },
  { q: "He pushed back on our first idea and he was right. The new brand finally looks like the company we are.", n: "Founder name", r: "Co-founder, Company" },
  { q: "Rare mix of strategist and craftsperson. We shipped the identity and the launch story in one motion.", n: "Founder name", r: "Head of Brand, Company" },
  { q: "Clear thinking, zero fluff. Our team still uses his guidelines every week.", n: "Founder name", r: "Founder, Company" },
];

const EASE = [0.16, 1, 0.3, 1];
const reveal = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.8, ease: EASE } };

const Label = ({ n, children }) => (
  <p className="mb-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--muted)]">
    <span className="tabular-nums">{n}</span><span className="h-px w-8 bg-[var(--line)]" />{children}
  </p>
);

function Avatar({ size = 28 }) {
  const [ok, setOk] = useState(true);
  return ok ? (
    <img src={PHOTO} alt="Elias E." width={size} height={size} onError={() => setOk(false)} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span className="grid shrink-0 place-items-center rounded-full bg-[var(--fg)] text-[10px] font-semibold text-[var(--bg)]" style={{ width: size, height: size }}>EE</span>
  );
}


/* ───────────── Headline ───────────── */

// light: pure black + mid-gray   ·   dark: pure white + lighter gray
// both grays pass 3:1 contrast, which is the large-text requirement, on their backgrounds
const HEAD_CSS = `
.hl{--hl-ink:#000000;--hl-soft:#76767B;color:var(--hl-ink)}
.theme-dark .hl{--hl-ink:#FFFFFF;--hl-soft:#8E8E93}
.hl .hl-accent{color:var(--hl-soft)}
.hl[data-invert="true"]{color:var(--hl-soft)}
.hl[data-invert="true"] .hl-accent{color:var(--hl-ink)}
`;

// invert=false → strong text, gray "for ambitious Companies & Startups"
// invert=true  → gray text, strong highlight
function Headline({ invert = false }) {
  return (
    <>
      <style>{HEAD_CSS}</style>
      <h1
        data-invert={invert}
        className="hl max-w-full break-words font-display text-[clamp(1.9rem,6.6vw,5.75rem)] font-semibold leading-[0.98] tracking-[-0.04em]"
      >
        Strategy-led design{" "}
        <span className="hl-accent">for ambitious Companies &amp; Startups</span>
      </h1>
    </>
  );
}


/* ───────────── Work preview card ───────────── */

function WorkCard({ p, i }) {
  return (
    <motion.div {...reveal} transition={{ ...reveal.transition, delay: (i % 2) * 0.08 }}>
      <Link to="/work" className="group block" aria-label={`${p.name}, ${p.tag}, ${p.year}`} onClick={() => haptic(6)}>
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl" style={{ background: p.color }}>
          {p.cover ? (
            <img src={p.cover} alt={`${p.name} cover`} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
          ) : (
            <span className="absolute inset-0 grid place-items-center font-display text-3xl font-semibold tracking-tight" style={{ color: p.ink }}>{p.name}</span>
          )}
          <span aria-hidden="true" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-[var(--bg)] text-[var(--fg)] opacity-0 transition-all duration-300 group-hover:opacity-100">↗</span>
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-4">
          <h3 className="font-display text-xl font-semibold tracking-tight">{p.name}</h3>
          <span className="shrink-0 text-xs text-[var(--muted)]">{p.tag} · {p.year}</span>
        </div>
        <p className="mt-1 text-sm text-[var(--muted)]">{p.blurb}</p>
      </Link>
    </motion.div>
  );
}

/* ───────────── Testimonials ───────────── */

function Quotes() {
  const [i, setI] = useState(0);
  const n = QUOTES.length;
  const go = (d) => { haptic(6); setI((v) => (v + d + n) % n); };
  const q = QUOTES[i];
  return (
    <div tabIndex={0} onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }} className="outline-none" aria-roledescription="carousel">
      <div className="min-h-[15rem] sm:min-h-[13rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.figure key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4, ease: EASE }}>
            <blockquote className="font-display max-w-3xl text-2xl font-medium leading-[1.25] tracking-tight sm:text-4xl">“{q.q}”</blockquote>
            <figcaption className="mt-6 text-sm"><span className="font-medium">{q.n}</span><span className="text-[var(--muted)]">  ·  {q.r}</span></figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      <div className="mt-8 flex items-center gap-4">
        <span className="text-xs tabular-nums text-[var(--muted)]">{String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
        <span className="h-px flex-1 bg-[var(--line)]" />
        {[["←", -1, "Previous"], ["→", 1, "Next"]].map(([s, d, l]) => (
          <motion.button key={l} type="button" onClick={() => go(d)} aria-label={`${l} testimonial`} whileTap={{ scale: 0.92 }}
            className="grid h-11 w-11 place-items-center rounded-full border border-[var(--line)] transition-colors hover:bg-[var(--fg)] hover:text-[var(--bg)]">{s}</motion.button>
        ))}
      </div>
    </div>
  );
}

/* ───────────── Game: one-button, monochrome ───────────── */

const GW = 360, GH = 520, PW = 44, BX = 96;
const SCALE = [261.63, 293.66, 329.63, 392, 440];
const noteHz = (n) => SCALE[n % 5] * 2 ** (Math.floor(n / 5) % 3);
const fresh = () => ({ y: GH / 2, vy: 0, t: 0, pipes: [], dist: 0, score: 0, playing: false, dead: false, parts: [], shake: 0 });

function Game() {
  const cv = useRef(null);
  const g = useRef(fresh());
  const audio = useRef(null);
  const muted = useRef(false);
  const [ui, setUi] = useState({ status: "idle", score: 0, best: 0 });
  const [mute, setMute] = useState(false);

  useEffect(() => { try { const b = +localStorage.getItem("hop-best"); if (b) setUi((u) => ({ ...u, best: b })); } catch {} }, []);

  const ctx = () => {
    if (!audio.current) { try { audio.current = new (window.AudioContext || window.webkitAudioContext)(); } catch {} }
    audio.current?.state === "suspended" && audio.current.resume();
    return audio.current;
  };
  const tone = (f, d = 0.12, type = "sine", v = 0.1, when = 0, to) => {
    if (muted.current) return;
    const a = ctx(); if (!a) return;
    const o = a.createOscillator(), gn = a.createGain(), t = a.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(f, t);
    to && o.frequency.exponentialRampToValueAtTime(to, t + d);
    gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(gn).connect(a.destination); o.start(t); o.stop(t + d + 0.03);
  };
  const burst = (s, x, y, n) => {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, sp = 50 + Math.random() * 150; s.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, life: 1 }); }
  };

  const flap = () => {
    const s = g.current;
    if (!s.playing || s.dead) return;
    s.vy = -430; tone(340, 0.09, "sine", 0.07, 0, 520); haptic(5);
  };
  const start = useCallback(() => {
    g.current = { ...fresh(), playing: true, vy: -300, dist: 120 };
    setUi((u) => ({ ...u, status: "play", score: 0 }));
    ctx(); tone(440, 0.1); tone(660, 0.14, "sine", 0.08, 0.08); haptic(10);
    cv.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const c = cv.current, x = c.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = GW * dpr; c.height = GH * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    let fg = "#111", last = performance.now(), raf;
    const readFg = () => { fg = getComputedStyle(c).getPropertyValue("--fg").trim() || "#111"; };
    readFg();
    const mo = new MutationObserver(readFg);
    mo.observe(c.closest(".theme-root"), { attributes: true, attributeFilter: ["class"] });
    const rr = (px, py, w, h, r, fill) => { x.beginPath(); x.roundRect(px, py, w, h, r); x.fillStyle = fill; x.fill(); };

    const die = (s) => {
      s.dead = true; s.playing = false; s.shake = 10; s.vy = -200;
      tone(180, 0.5, "triangle", 0.12, 0, 50); haptic([60, 40, 100]); burst(s, BX, s.y, 16);
      const score = s.score;
      setUi((u) => { const best = Math.max(u.best, score); try { localStorage.setItem("hop-best", best); } catch {} return { ...u, status: "over", score, best }; });
    };

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const s = g.current; s.t += dt;
      const gap = Math.max(124, 170 - s.score * 1.6);

      if (s.playing && !s.dead) {
        s.vy += 1500 * dt; s.y += s.vy * dt;
        const spd = 150 + Math.min(s.score, 40) * 3.5;
        s.dist += spd * dt;
        if (s.dist >= 215) { s.dist = 0; s.pipes.push({ x: GW + 10, gy: 150 + Math.random() * (GH - 300), passed: false }); }
        s.pipes.forEach((p) => { p.x -= spd * dt; });
        s.pipes = s.pipes.filter((p) => p.x > -PW - 20);
        if (s.y < 14) { s.y = 14; s.vy = 0; }
        if (Math.random() < 0.6) s.parts.push({ x: BX - 8, y: s.y + (Math.random() - 0.5) * 6, vx: -40, vy: 0, life: 0.6 });
        for (const p of s.pipes) {
          if (!p.passed && p.x + PW < BX - 12) {
            p.passed = true; s.score++;
            tone(noteHz(s.score) * 2, 0.16, "triangle", 0.08); haptic(7);
            setUi((u) => ({ ...u, score: s.score }));
          }
          if (BX + 11 > p.x && BX - 11 < p.x + PW && (s.y - 11 < p.gy - gap / 2 || s.y + 11 > p.gy + gap / 2)) { die(s); break; }
        }
        if (s.y > GH - 14 && !s.dead) die(s);
      } else if (s.dead) { s.vy += 1500 * dt; s.y += s.vy * dt; }
      else { s.y = GH / 2 + Math.sin(s.t * 2.4) * 10; }
      s.shake *= 0.88;

      x.save(); x.clearRect(0, 0, GW, GH);
      if (s.shake > 0.3) x.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);

      x.globalAlpha = 0.92;
      s.pipes.forEach((p) => {
        const top = p.gy - gap / 2, bot = p.gy + gap / 2;
        rr(p.x, -20, PW, top + 20, [0, 0, 6, 6], fg); rr(p.x, bot, PW, GH - bot + 20, [6, 6, 0, 0], fg);
      });
      x.globalAlpha = 1;

      s.parts = s.parts.filter((q) => {
        q.vy += 400 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt * 1.6;
        x.globalAlpha = Math.max(0, q.life) * 0.5; x.fillStyle = fg; x.fillRect(q.x, q.y, 3, 3); x.globalAlpha = 1;
        return q.life > 0;
      });

      x.fillStyle = fg; x.beginPath(); x.arc(BX, s.y, 11, 0, 7); x.fill();
      x.strokeStyle = fg; x.globalAlpha = 0.25 + 0.1 * Math.sin(s.t * 5); x.lineWidth = 1.5; x.beginPath(); x.arc(BX, s.y, 17, 0, 7); x.stroke(); x.globalAlpha = 1;

      if (s.playing || s.dead) {
        x.fillStyle = fg; x.globalAlpha = 0.9; x.textAlign = "center"; x.textBaseline = "top";
        x.font = "600 52px 'Archivo', system-ui, sans-serif"; x.fillText(String(s.score), GW / 2, 18); x.globalAlpha = 1;
      }
      x.restore();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); mo.disconnect(); };
  }, []);

  const onKey = (e) => { if (["Space", "ArrowUp", "Enter"].includes(e.code)) { e.preventDefault(); ui.status === "play" ? flap() : start(); } };
  const stat = "rounded-xl border border-[var(--line)] px-5 py-3";

  return (
    <div className="grid items-center gap-12 md:grid-cols-2">
      <div>
        <Label n="06">Bored? Play a little game</Label>
        <h2 className="font-display max-w-md text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl">Dodge some obstacles</h2>
        <p className="mt-5 max-w-sm text-[var(--muted)]">Tap, click or press space to stay airborne and slip through the gaps. Sound and vibration on.</p>
        <div className="mt-8 flex items-center gap-3">
          <div className={stat}><p className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">Score</p><p className="font-display text-2xl font-semibold tabular-nums">{ui.score}</p></div>
          <div className={stat}><p className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">Best</p><p className="font-display text-2xl font-semibold tabular-nums">{ui.best}</p></div>
          <button type="button" onClick={() => { muted.current = !muted.current; setMute(muted.current); haptic(6); }} aria-pressed={mute} aria-label={mute ? "Unmute sound" : "Mute sound"}
            className="ml-auto grid h-12 w-12 place-items-center rounded-full border border-[var(--line)] transition-colors hover:bg-[var(--fg)] hover:text-[var(--bg)]">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 5 6 9H3v6h3l5 4z" />{mute ? <path d="m16 9 5 6M21 9l-5 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />}
            </svg>
          </button>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[22.5rem] overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--card)]">
        <canvas ref={cv} tabIndex={0} onPointerDown={() => ui.status === "play" && flap()} onKeyDown={onKey}
          aria-label="One-button game. Press space or tap to stay airborne." className="block w-full touch-none select-none outline-none" style={{ aspectRatio: `${GW} / ${GH}` }} />
        {ui.status !== "play" && (
          <div className="absolute inset-0 grid place-items-end p-4">
            <Glass className="w-full rounded-2xl p-5 text-center" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={spring}>
              <h3 className="font-display text-xl font-semibold tracking-tight">{ui.status === "over" ? (ui.score ? `${ui.score} cleared.` : "Zero. Try again.") : "Ready when you are."}</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">{ui.status === "over" ? (ui.score >= ui.best && ui.score > 0 ? "A new personal best." : "One more run?") : "Tap to start."}</p>
              <button onClick={start} className="mt-4 rounded-full bg-[var(--fg)] px-6 py-2.5 text-sm font-medium text-[var(--bg)] transition-transform hover:scale-105 active:scale-95">{ui.status === "over" ? "Play again" : "Start"}</button>
            </Glass>
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────────── Page ───────────── */

export default function Home() {
  const reduce = useReducedMotion();
  const procRef = useRef(null);
  const { scrollYProgress: pp } = useScroll({ target: procRef, offset: ["start 80%", "end 55%"] });
  const preview = PROJECTS.slice(0, PREVIEW_COUNT);

  return (
    <Layout>
      {/* hero: compact, so work is visible almost immediately */}
      <section className="mx-auto max-w-6xl px-6 pb-14 pt-28 sm:pt-32">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15, duration: 0.7 }}
          className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--muted)]">
          <span className="flex items-center gap-2.5 text-[var(--fg)]"><Avatar size={28} />Elias E.</span>
          <span className="hidden h-3 w-px bg-[var(--line)] sm:block" />
          <span>Brand • Product designer &amp; Strategist</span>
          <span className="flex items-center gap-2 sm:ml-auto">
            <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500/60" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" /></span>
            Open to new partnerships · Q1 2027
          </span>
        </motion.div>

        <Headline reduce={reduce} />

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.8, ease: EASE }}
          className="mt-8 grid gap-6 md:grid-cols-[1.3fr_1fr] md:items-end">
          <p className="max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">I'm Elias, a designer and creative partner for startups and companies. I work beside founders to sharpen what they stand for, then build an identity the market remembers and competitors can't copy.</p>
          <div className="flex items-center gap-6 md:justify-end">
            <a href="#work" className="text-sm font-medium underline underline-offset-4">See the work ↓</a>
            <Magnetic strength={0.25}>
              <Link to="/contact" className="inline-flex items-center gap-3 rounded-full bg-[var(--fg)] py-3.5 pl-6 pr-4 text-sm font-medium text-[var(--bg)]">
                Start a project <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-full bg-[var(--bg)] text-[var(--fg)]">↗</span>
              </Link>
            </Magnetic>
          </div>
        </motion.div>
      </section>

      {/* work preview */}
      <section id="work" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-t border-[var(--line)] pt-8">
          <div>
            <Label n="01">Work</Label>
            <h2 className="font-display text-3xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">Selected work, by brand.</h2>
          </div>
          <Link to="/work" className="text-sm font-medium underline underline-offset-4">View all work ↗</Link>
        </div>
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2">
          {preview.map((p, i) => <WorkCard key={p.id} p={p} i={i} />)}
        </div>
        <div className="mt-14 text-center">
          <Link to="/work" className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-6 py-3 text-sm font-medium transition-colors hover:bg-[var(--fg)] hover:text-[var(--bg)]">See every project <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      {/* services */}
      <section id="services" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-24">
        <motion.div {...reveal}>
          <Label n="02">Services</Label>
          <h2 className="font-display max-w-xl text-3xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">What I bring to your business.</h2>
        </motion.div>
        <ul className="mt-12 grid border-l border-t border-[var(--line)] sm:grid-cols-2">
          {SERVICES.map(([title, desc], i) => (
            <motion.li key={title} {...reveal} transition={{ ...reveal.transition, delay: (i % 2) * 0.06 }}
              className="border-b border-r border-[var(--line)] p-7 transition-colors hover:bg-[var(--tint)] sm:p-9">
              <span className="text-xs tabular-nums text-[var(--muted)]">0{i + 1}</span>
              <h3 className="font-display mt-6 text-2xl font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[var(--muted)]">{desc}</p>
            </motion.li>
          ))}
        </ul>
      </section>

      {/* about */}
      <section id="about" className="mx-auto grid max-w-6xl scroll-mt-20 gap-14 px-6 pb-24 md:grid-cols-[0.8fr_1.2fr]">
        <motion.div {...reveal}>
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[var(--line)]">
            <img src={PHOTO} alt="Elias E." onError={(e) => (e.currentTarget.style.display = "none")} className="absolute inset-0 h-full w-full object-cover grayscale transition duration-700 hover:grayscale-0" />
          </div>
          <p className="mt-3 text-xs text-[var(--muted)]">Elias E. ⌁ Brand · Product designer · Creative partner · Strategist</p>
        </motion.div>
        <motion.div {...reveal} className="flex flex-col justify-center">
          <Label n="03">About</Label>
          <h2 className="font-display text-3xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">I don't decorate companies. I help them decide who they are.</h2>
          <div className="mt-6 max-w-lg space-y-4 leading-relaxed text-[var(--muted)]">
            <p>Most founders don't have a design problem. They have a clarity problem that manifests as a design problem. My approach begins with the thinking, then makes it impossible to ignore.</p>
            <p>I work with a small number of teams at a time, so the person you meet on the first call is the person doing the work.</p>
          </div>
          <ol className="mt-10 border-t border-[var(--line)] text-sm">
            {["Strategy before design", "Direct collaboration, from start to finish", "Clear, Honest feedback throughout"].map((t, i) => (
              <li key={t} className="flex gap-6 border-b border-[var(--line)] py-4"><span className="tabular-nums text-[var(--muted)]">0{i + 1}</span>{t}</li>
            ))}
          </ol>
        </motion.div>
      </section>

      {/* process */}
      <section id="process" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-24">
        <motion.div {...reveal}>
          <Label n="04">Process</Label>
          <h2 className="font-display max-w-2xl text-3xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">What working together looks like</h2>
        </motion.div>
        <div ref={procRef} className="relative mt-14 grid gap-12 pt-8 md:grid-cols-4 md:gap-8">
          <div className="absolute inset-x-0 top-0 h-px bg-[var(--line)]" />
          <motion.div style={{ scaleX: pp, transformOrigin: "left" }} className="absolute inset-x-0 top-0 h-px bg-[var(--fg)]" />
          {PROCESS.map(([t, d], i) => (
            <motion.div key={t} {...reveal} transition={{ ...reveal.transition, delay: i * 0.08 }}>
              <span className="text-xs tabular-nums text-[var(--muted)]">0{i + 1}</span>
              <h3 className="font-display mt-4 text-2xl font-semibold tracking-tight">{t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* kind words */}
      <section id="kind-words" className="mx-auto max-w-6xl px-6 pb-24">
        <Label n="05">Kind words</Label>
        <Quotes />
      </section>

      {/* contact */}
      <section id="contact" className="px-4 pb-4">
        <motion.div {...reveal} className="mx-auto max-w-6xl rounded-2xl bg-[var(--fg)] px-8 py-16 text-[var(--bg)] sm:px-14 sm:py-24">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] opacity-60">Contact</p>
          <h2 className="font-display mt-6 max-w-3xl text-4xl font-semibold leading-[1.02] tracking-tight sm:text-6xl">Let’s talk about your next project.</h2>
          <p className="mt-6 max-w-md opacity-60">
Tell me about your business, what you’re working towards and where you need support. I’ll review the details and get back to you with how I can help.</p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Magnetic strength={0.25}><Link to="/contact" className="inline-flex rounded-full bg-[var(--bg)] px-7 py-3.5 text-sm font-medium text-[var(--fg)]">Start a project</Link></Magnetic>
            <a href={`mailto:${EMAIL}`} className="inline-flex rounded-full border border-current/30 px-7 py-3.5 text-sm font-medium transition-opacity hover:opacity-70">Email me</a>
          </div>
        </motion.div>
      </section>

      {/* game: last section before the footer */}
      <section id="play" className="mx-auto max-w-6xl scroll-mt-20 px-6 pb-8 pt-24"><Game /></section>
      <p className="mx-auto max-w-6xl px-6 pb-32 pt-8 text-xs text-[var(--muted)] sm:pb-8">© {new Date().getFullYear()} Elias E.</p>
    </Layout>
  );
}