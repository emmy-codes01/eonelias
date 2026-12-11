// Home.jsx — route "/"
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Layout, { Glass, Magnetic, spring, haptic } from "./Layout";
import PHOTO from "../assets/images/pfp2.PNG"; // src/assets/images/pfp.jpg (path is relative to this file)

/* ───────────── DATA (replace with your real content) ───────────── */


const FOLDERS = [
  { title: "Selected work", color: "#C4B5FD", ink: "#2E1F6B", line: "Identity systems built to scale with the company.", items: ["Brand Name One", "Brand Name Two", "Brand Name Three"] },
  { title: "Founder partnerships", color: "#FDE047", ink: "#5A4700", line: "Embedded with the team from first pitch to public launch.", items: ["Pre-seed positioning", "Series A rebrand", "Launch campaign"] },
  { title: "Thinking", color: "#BEF264", ink: "#2B4A00", line: "Notes on positioning, taste, and why most brands blur together.", items: ["Essays", "Talks", "Teardowns"] },
  { title: "Say hello", color: "#FDA4AF", ink: "#6B1A2A", line: "Tell me what you're building. I reply within two working days.", items: ["Book a 20-min intro", "eonvx3@gmail.com", "LinkedIn"] },
];

const MARQUEE = ["Positioning", "Identity", "Naming", "Creative direction", "Brand systems", "Launch strategy", "Narrative", "Art direction"];

const PROCESS = [
  ["Listen", "A working session on your market, your numbers and what the company needs to be known for. I leave with a brief you'd sign."],
  ["Position", "I find the sharp, ownable idea. One sentence, one enemy, one promise your team can repeat without a deck."],
  ["Design", "Name, identity, type, color, motion. Built as one system and tested on the surfaces your customers actually see."],
  ["Launch", "Guidelines, assets and a rollout plan. Then I stay close while the brand meets the real world."],
];

// PLACEHOLDER quotes — replace with real testimonials before launch.
const QUOTES = [
  { q: "Elias gave us a position we could defend in every room. Fundraising conversations got shorter and sharper.", n: "Founder name", r: "CEO, Company" },
  { q: "He pushed back on our first idea and he was right. The new brand finally looks like the company we are.", n: "Founder name", r: "Co-founder, Company" },
  { q: "Rare mix of strategist and craftsperson. We shipped the identity and the launch story in one motion.", n: "Founder name", r: "Head of Brand, Company" },
  { q: "Clear thinking, zero fluff. Our team still uses his guidelines every week.", n: "Founder name", r: "Founder, Company" },
];

const SERVICES = [
  ["Brand strategy", "Positioning, narrative and the one sentence your market repeats."],
  ["Visual identity", "Logo, type, color and motion, drawn as one coherent system."],
  ["Creative direction", "Campaigns, launches and the taste calls nobody else will make."],
  ["Founder-led brand", "Your voice, your story, sharpened for decks, stages and feeds."],
];

function Avatar({ size = 28 }) {
  const [ok, setOk] = useState(true);
  return ok ? (
    <img src={PHOTO} alt="Elias E." width={size} height={size} onError={() => setOk(false)} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span className="grid shrink-0 place-items-center rounded-full bg-[var(--fg)] text-[10px] font-semibold text-[var(--bg)]" style={{ width: size, height: size }}>EE</span>
  );
}

/* ───────────── Folder ───────────── */

function Folder({ f }) {
  const [hover, setHover] = useState(false);
  const [tap, setTap] = useState(false);
  const state = hover || tap ? "open" : "rest";
  return (
    <motion.article animate={state} initial="rest" onHoverStart={() => setHover(true)} onHoverEnd={() => setHover(false)}
      onClick={() => { haptic(6); setTap((v) => !v); }}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setTap((v) => !v))}
      onBlur={() => setTap(false)} whileTap={{ scale: 0.985 }} tabIndex={0} role="button" aria-expanded={state === "open"}
      className="relative h-[19rem] cursor-pointer rounded-[2rem] outline-none focus-visible:ring-2 focus-visible:ring-[var(--fg)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--bg)]"
      style={{ perspective: 900 }}>
      <div className="absolute inset-0 rounded-[2rem]" style={{ background: f.color, filter: "brightness(.92)" }} />
      <div className="absolute -top-3 left-0 h-10 w-1/2 rounded-t-[1.5rem]" style={{ background: f.color, filter: "brightness(.92)" }} />
      <div className="absolute inset-x-4 bottom-0 top-5">
        {f.items.map((item, i) => (
          <motion.div key={item} variants={{ rest: { y: i * 22, rotate: 0 }, open: { y: i * 22 - 48 - i * 6, rotate: (i - 1) * 1.8 } }}
            transition={{ ...spring, delay: i * 0.03 }}
            className="absolute inset-x-0 rounded-2xl bg-white/95 px-4 py-3 text-[13px] font-medium text-[#111214] shadow-[0_6px_18px_-8px_rgba(0,0,0,.3)]"
            style={{ top: 0, zIndex: i + 1 }}>{item}</motion.div>
        ))}
      </div>
      <motion.div variants={{ rest: { rotateX: 0 }, open: { rotateX: -9 } }} transition={spring}
        style={{ background: f.color, transformOrigin: "bottom", zIndex: 10 }}
        className="absolute inset-x-0 bottom-0 flex h-[58%] flex-col justify-end rounded-[2rem] p-6">
        <h3 className="font-display text-2xl font-semibold tracking-tight" style={{ color: f.ink }}>{f.title}</h3>
        <p className="mt-1.5 max-w-[26ch] text-sm leading-snug" style={{ color: f.ink, opacity: 0.75 }}>{f.line}</p>
      </motion.div>
    </motion.article>
  );
}

/* ───────────── Game: Jelly hop (just for fun) ───────────── */

const GW = 360, GH = 520, PW = 58, BX = 96;
const PILLARS = ["#C4B5FD", "#BEF264", "#FDA4AF", "#7DD3FC"];
const SCALE = [261.63, 293.66, 329.63, 392, 440];
const noteHz = (n) => SCALE[n % 5] * 2 ** (Math.floor(n / 5) % 3);
const fresh = () => ({
  y: GH / 2, vy: 0, t: 0, pipes: [], dist: 0, n: 0, score: 0, playing: false, dead: false, parts: [], shake: 0,
  clouds: Array.from({ length: 5 }, (_, i) => ({ x: Math.random() * GW, y: 40 + i * 90 + Math.random() * 30, s: 0.6 + Math.random() * 0.9, v: 8 + Math.random() * 14 })),
});

function JellyGame() {
  const cv = useRef(null);
  const g = useRef(fresh());
  const audio = useRef(null);
  const muted = useRef(false);
  const [ui, setUi] = useState({ status: "idle", score: 0, best: 0 });
  const [mute, setMute] = useState(false);

  useEffect(() => {
    try { const b = +localStorage.getItem("jelly-best"); if (b) setUi((u) => ({ ...u, best: b })); } catch {}
  }, []);

  const ctx = () => {
    if (!audio.current) { try { audio.current = new (window.AudioContext || window.webkitAudioContext)(); } catch {} }
    audio.current?.state === "suspended" && audio.current.resume();
    return audio.current;
  };
  const tone = (f, d = 0.12, type = "sine", v = 0.12, when = 0, to) => {
    if (muted.current) return;
    const a = ctx(); if (!a) return;
    const o = a.createOscillator(), gn = a.createGain(), t = a.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(f, t);
    to && o.frequency.exponentialRampToValueAtTime(to, t + d);
    gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(gn).connect(a.destination); o.start(t); o.stop(t + d + 0.03);
  };

  const burst = (s, x, y, n, colors) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 180;
      s.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 1, c: colors[i % colors.length] });
    }
  };

  const flap = () => {
    const s = g.current;
    if (!s.playing || s.dead) return;
    s.vy = -430;
    tone(380, 0.09, "sine", 0.1, 0, 640); haptic(5);
    burst(s, BX - 10, s.y + 8, 3, ["#fff"]);
  };

  const start = useCallback(() => {
    g.current = { ...fresh(), playing: true, vy: -300, dist: 120 };
    setUi((u) => ({ ...u, status: "play", score: 0 }));
    ctx(); tone(523, 0.1, "sine", 0.1); tone(784, 0.14, "sine", 0.09, 0.08); haptic(10);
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
      s.dead = true; s.playing = false; s.shake = 14; s.vy = -260;
      tone(220, 0.5, "sawtooth", 0.14, 0, 45); tone(110, 0.4, "square", 0.08, 0.05, 40); haptic([60, 40, 100]);
      burst(s, BX, s.y, 18, ["#FDE047", "#FB923C", "#fff"]);
      const score = s.score;
      setUi((u) => { const best = Math.max(u.best, score); try { localStorage.setItem("jelly-best", best); } catch {} return { ...u, status: "over", score, best }; });
    };

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const s = g.current;
      s.t += dt;
      const gap = Math.max(122, 168 - s.score * 1.6);

      if (s.playing && !s.dead) {
        s.vy += 1500 * dt; s.y += s.vy * dt;
        const spd = 150 + Math.min(s.score, 40) * 3.5;
        s.dist += spd * dt;
        if (s.dist >= 215) { s.dist = 0; s.pipes.push({ x: GW + 10, gy: 150 + Math.random() * (GH - 300), c: s.n++ % PILLARS.length, passed: false }); }
        s.pipes.forEach((p) => { p.x -= spd * dt; });
        s.pipes = s.pipes.filter((p) => p.x > -PW - 20);
        if (s.y < 16) { s.y = 16; s.vy = 0; }
        for (const p of s.pipes) {
          if (!p.passed && p.x + PW < BX - 14) {
            p.passed = true; s.score++;
            tone(noteHz(s.score) * 2, 0.16, "triangle", 0.12); haptic(7);
            burst(s, BX, s.y, 6, [PILLARS[p.c], "#fff"]);
            if (s.score % 10 === 0) { [0, 1, 2, 3].forEach((k) => tone(noteHz(k * 2) * 2, 0.2, "sine", 0.1, k * 0.07)); haptic([15, 30, 15, 30, 25]); burst(s, BX, s.y, 24, PILLARS); }
            setUi((u) => ({ ...u, score: s.score }));
          }
          if (BX + 14 > p.x && BX - 14 < p.x + PW && (s.y - 14 < p.gy - gap / 2 || s.y + 14 > p.gy + gap / 2)) { die(s); break; }
        }
        if (s.y > GH - 16 && !s.dead) die(s);
      } else if (s.dead) {
        s.vy += 1500 * dt; s.y += s.vy * dt;
      } else {
        s.y = GH / 2 + Math.sin(s.t * 3) * 10; s.vy = Math.cos(s.t * 3) * 120;
      }
      s.shake *= 0.88;

      x.save();
      x.clearRect(0, 0, GW, GH);
      if (s.shake > 0.3) x.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);

      // clouds
      s.clouds.forEach((cl) => {
        cl.x -= cl.v * dt; if (cl.x < -90) cl.x = GW + 90;
        x.globalAlpha = 0.07; x.fillStyle = fg;
        [[0, 0, 34], [28, 6, 26], [-28, 8, 24]].forEach(([dx, dy, r]) => { x.beginPath(); x.ellipse(cl.x + dx * cl.s, cl.y + dy * cl.s, r * cl.s * 1.3, r * cl.s * 0.8, 0, 0, 7); x.fill(); });
        x.globalAlpha = 1;
      });

      // pillars
      s.pipes.forEach((p) => {
        const col = PILLARS[p.c], top = p.gy - gap / 2, bot = p.gy + gap / 2;
        rr(p.x, -20, PW, top + 20, [0, 0, 16, 16], col);
        rr(p.x, bot, PW, GH - bot + 20, [16, 16, 0, 0], col);
        x.globalAlpha = 0.12; x.fillStyle = "#000";
        rr(p.x + PW - 12, -20, 12, top + 20, [0, 0, 16, 0], "#000"); rr(p.x + PW - 12, bot, 12, GH - bot + 20, [16, 0, 0, 0], "#000");
        x.globalAlpha = 0.35; rr(p.x + 8, -20, 6, top + 12, 3, "#fff"); rr(p.x + 8, bot + 8, 6, GH - bot, 3, "#fff");
        x.globalAlpha = 1;
      });

      // particles
      s.parts = s.parts.filter((q) => {
        q.vy += 600 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt * 1.8;
        x.globalAlpha = Math.max(0, q.life); x.fillStyle = q.c;
        x.beginPath(); x.arc(q.x, q.y, 3 + q.life * 2, 0, 7); x.fill(); x.globalAlpha = 1;
        return q.life > 0;
      });

      // jelly
      const sq = Math.min(Math.abs(s.vy) / 2200, 0.2);
      x.save();
      x.translate(BX, s.y);
      x.rotate(s.dead ? s.t * 8 : Math.max(-0.45, Math.min(0.85, s.vy / 900)));
      x.scale(1 - sq * (s.vy < 0 ? 0 : 0.6) + (s.vy < 0 ? sq : 0), 1 + sq * (s.vy < 0 ? 0.8 : -0.5));
      const gr = x.createLinearGradient(0, -18, 0, 18); gr.addColorStop(0, "#FDE047"); gr.addColorStop(1, "#FB923C");
      x.fillStyle = gr; x.beginPath(); x.ellipse(0, 0, 19, 17, 0, 0, 7); x.fill();
      x.fillStyle = "rgba(255,255,255,.6)"; x.beginPath(); x.ellipse(-7, -9, 6, 3.5, -0.5, 0, 7); x.fill();
      const blink = s.t % 3.4 < 0.12;
      x.fillStyle = "#fff"; x.strokeStyle = "#1a1a1a"; x.lineWidth = 2;
      [4, 12].forEach((ex) => {
        if (blink || s.dead) { x.beginPath(); x.moveTo(ex - 3, -3); x.lineTo(ex + 3, -1); x.stroke(); if (s.dead) { x.beginPath(); x.moveTo(ex - 3, -1); x.lineTo(ex + 3, -3); x.stroke(); } }
        else { x.beginPath(); x.arc(ex, -3, 4.2, 0, 7); x.fill(); x.fillStyle = "#1a1a1a"; x.beginPath(); x.arc(ex + 1.2, -3 + Math.max(-1, Math.min(1.5, s.vy / 400)), 2, 0, 7); x.fill(); x.fillStyle = "#fff"; }
      });
      x.beginPath(); x.arc(9, 6, s.dead ? 3 : 2.5, s.dead ? Math.PI : 0, s.dead ? 0 : Math.PI); x.stroke();
      x.restore();

      if (s.playing || s.dead) {
        x.fillStyle = fg; x.globalAlpha = 0.85; x.textAlign = "center"; x.textBaseline = "top";
        x.font = "700 54px 'Bricolage Grotesque', system-ui, sans-serif"; x.fillText(String(s.score), GW / 2, 18); x.globalAlpha = 1;
      }
      x.restore();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); mo.disconnect(); };
  }, []);

  const onKey = (e) => {
    if (["Space", "ArrowUp", "Enter"].includes(e.code)) { e.preventDefault(); ui.status === "play" ? flap() : start(); }
  };

  return (
    <div className="grid items-center gap-10 md:grid-cols-2">
      <div>
        <h2 className="font-display max-w-md text-3xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">You made it this far. Take a break.</h2>
        <p className="mt-4 max-w-sm text-[var(--muted)]">
          Meet Jelly. It has one move and zero sense of self-preservation. Tap, click or press space to hop through the gaps.
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Glass className="rounded-2xl px-5 py-3"><p className="text-xs text-[var(--muted)]">Score</p><p className="font-display text-2xl font-semibold tabular-nums">{ui.score}</p></Glass>
          <Glass className="rounded-2xl px-5 py-3"><p className="text-xs text-[var(--muted)]">Best</p><p className="font-display text-2xl font-semibold tabular-nums">{ui.best}</p></Glass>
          <Glass as="button" onClick={() => { muted.current = !muted.current; setMute(muted.current); haptic(6); }} aria-pressed={mute} aria-label={mute ? "Unmute sound" : "Mute sound"}
            whileTap={{ scale: 0.92 }} className="ml-auto grid h-12 w-12 place-items-center rounded-full">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 5 6 9H3v6h3l5 4z" />{mute ? <path d="m16 9 5 6M21 9l-5 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />}
            </svg>
          </Glass>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[22.5rem] overflow-hidden rounded-[2rem] border border-[var(--line)] bg-[var(--card)]">
        <canvas ref={cv} tabIndex={0} onPointerDown={() => ui.status === "play" && flap()} onKeyDown={onKey}
          aria-label="Jelly hop game. Press space or tap to hop." className="block w-full touch-none select-none outline-none" style={{ aspectRatio: `${GW} / ${GH}` }} />
        {ui.status !== "play" && (
          <div className="absolute inset-0 grid place-items-end p-5">
            <Glass className="w-full rounded-[1.75rem] p-6 text-center" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={spring}>
              <h3 className="font-display text-2xl font-semibold tracking-tight">{ui.status === "over" ? (ui.score ? `${ui.score} gates. Not bad.` : "Zero. Bold strategy.") : "Jelly hop"}</h3>
              <p className="mt-1.5 text-sm text-[var(--muted)]">{ui.status === "over" ? (ui.score >= ui.best && ui.score > 0 ? "That's a new personal best." : "Jelly bounced back. Want another go?") : "Tap to hop. Sound and vibration on."}</p>
              <button onClick={start} className="mt-4 rounded-full bg-[var(--fg)] px-6 py-3 text-sm font-medium text-[var(--bg)] transition-transform hover:scale-105 active:scale-95">
                {ui.status === "over" ? "Hop again" : "Start hopping"}
              </button>
            </Glass>
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────────── Typing headline ───────────── */

const HEAD_LINES = ["Make Your Brand A"];
const HEAD_WORDS = ["Business asset.", "Market advantage.", "Competitive edge.", "Iconic."]; // last word cycles through these, then loops

function Headline({ reduce }) {
  const [lines, setLines] = useState(reduce ? HEAD_LINES : HEAD_LINES.map(() => ""));
  const [word, setWord] = useState(reduce ? HEAD_WORDS[0] : "");
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduce) return;
    let dead = false;
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const jitter = (b) => b + Math.random() * 40;
    // FIX: one empty slot per headline line (was hard-coded ["", ""], which added a blank row)
    setLines(HEAD_LINES.map(() => "")); setWord(""); setActive(0);
    (async () => {
      await sleep(600);
      for (let l = 0; l < HEAD_LINES.length && !dead; l++) {
        setActive(l);
        for (let c = 1; c <= HEAD_LINES[l].length && !dead; c++) {
          setLines((p) => p.map((t, i) => (i === l ? HEAD_LINES[l].slice(0, c) : t)));
          await sleep(jitter(45));
        }
        await sleep(160);
      }
      setActive(HEAD_LINES.length); // FIX: caret moves to the cycling-word row (was hard-coded 2)
      let i = 0;
      while (!dead) {
        const w = HEAD_WORDS[i % HEAD_WORDS.length];
        for (let c = 1; c <= w.length && !dead; c++) { setWord(w.slice(0, c)); await sleep(jitter(70)); }
        await sleep(1900);
        for (let c = w.length - 1; c >= 0 && !dead; c--) { setWord(w.slice(0, c)); await sleep(38); }
        await sleep(280);
        i++;
      }
    })();
    return () => { dead = true; };
  }, [reduce]);

  const caret = (
    <motion.span aria-hidden="true" className="ml-[0.06em] inline-block h-[0.82em] w-[0.055em] translate-y-[0.06em] rounded-full bg-current"
      animate={{ opacity: [1, 1, 0, 0] }} transition={{ duration: 1, repeat: Infinity, times: [0, 0.5, 0.5, 1] }} />
  );
  const texts = [...lines, word];

  return (
    <h1 aria-label={`${HEAD_LINES.join(" ")} ${HEAD_WORDS[0]}`}
      className="font-display text-[clamp(2.75rem,8.4vw,6.5rem)] font-semibold leading-[0.95] tracking-[-0.035em]">
      {texts.map((t, i) => (
        <span key={i} aria-hidden="true" className="block min-h-[1.02em] whitespace-nowrap">
          {t}{active === i && caret}
        </span>
      ))}
    </h1>
  );
}

/* ───────────── Page ───────────── */

export default function Home() {
  const reduce = useReducedMotion();
  const heroRef = useRef(null);
  const procRef = useRef(null);
  const quoteBox = useRef(null);
  const quoteRow = useRef(null);
  const [dragW, setDragW] = useState(0);

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const headY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -80]);
  const headOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.2]);
  const { scrollYProgress: pp } = useScroll({ target: procRef, offset: ["start 65%", "end 70%"] });

  useEffect(() => {
    const m = () => setDragW(Math.max(0, quoteRow.current.scrollWidth - quoteBox.current.clientWidth));
    m(); window.addEventListener("resize", m);
    return () => window.removeEventListener("resize", m);
  }, []);

  const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-80px" }, transition: { duration: 0.7 } };

  return (
    <Layout>
      {/* hero */}
      <section ref={heroRef} className="relative mx-auto flex min-h-[94vh] max-w-5xl flex-col justify-center px-6 pb-16 pt-32">
        <div className="pointer-events-none absolute inset-0" style={{ opacity: "var(--orb)" }} aria-hidden="true">
          {[["#C4B5FD", "-left-10 top-24", 90], ["#FDE047", "right-0 top-10", -70], ["#FDA4AF", "right-1/4 bottom-4", 60]].map(([c, pos, d], i) => (
            <motion.div key={i} className={`absolute h-72 w-72 rounded-full blur-3xl ${pos}`} style={{ background: c }}
              animate={reduce ? undefined : { x: [0, d, 0], y: [0, -d / 2, 0] }} transition={{ duration: 14 + i * 3, repeat: Infinity, ease: "easeInOut" }} />
          ))}
        </div>
        <motion.div style={{ y: headY, opacity: headOpacity }} className="relative z-10">
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
            className="lg mb-8 inline-flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-sm text-[var(--muted)]">
            <span className="relative">
              <Avatar size={30} />
              <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500/60" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white/80" /></span>
            </span>
            Open to new partnerships in Q1 2027
          </motion.p>
          <Headline reduce={reduce} />
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.7 }} className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-md text-lg leading-relaxed text-[var(--muted)]">I'm Elias, a Designer and Creative partner for startups and companies. I work beside founders to sharpen what they stand for, then build an identity the market remembers and competitors can't copy.</p>
            <Magnetic>
              <Link to="/contact" className="inline-flex items-center gap-3 rounded-full bg-[var(--fg)] py-4 pl-7 pr-5 text-base font-medium text-[var(--bg)]">
                Start a project <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--bg)] text-[var(--fg)]">↗</span>
              </Link>
            </Magnetic>
          </motion.div>
        </motion.div>
      </section>

      {/* marquee */}
      <div className="overflow-hidden border-y border-[var(--line)] py-5" aria-hidden="true">
        <motion.div className="font-display flex w-max gap-10 whitespace-nowrap text-2xl tracking-tight text-[var(--muted)]" animate={reduce ? undefined : { x: ["0%", "-50%"] }} transition={{ duration: 36, ease: "linear", repeat: Infinity }}>
          {[...MARQUEE, ...MARQUEE].map((m, i) => <span key={i} className="flex items-center gap-10">{m}<span className="h-1.5 w-1.5 rounded-full bg-current opacity-40" /></span>)}
        </motion.div>
      </div>

      {/* folders */}
      <section id="folders" className="mx-auto max-w-5xl px-6 py-28">
        <motion.h2 {...reveal} className="font-display max-w-xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">Everything you need to judge the work, in four folders.</motion.h2>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[var(--muted)]">
          <p>Hover or tap to peek inside.</p>
          <Link to="/work" className="font-medium text-[var(--fg)] underline underline-offset-4">See all work ↗</Link>
        </div>
        <div className="mt-14 grid gap-x-6 gap-y-10 sm:grid-cols-2">{FOLDERS.map((f) => <Folder key={f.title} f={f} />)}</div>
      </section>

      {/* about */}
      <section id="about" className="mx-auto grid max-w-5xl gap-12 px-6 pb-28 md:grid-cols-[1fr_1.4fr]">
        <motion.div {...reveal}>
          {/* Uses the imported pfp.jpg */}
          <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-[2rem]" style={{ background: "linear-gradient(145deg,#C4B5FD,#FDA4AF 60%,#FDE047)" }}>
            <span className="font-display text-7xl font-bold tracking-tighter text-[#111214]/80">EE</span>
            <img src={PHOTO} alt="Elias E." onError={(e) => (e.currentTarget.style.display = "none")} className="absolute inset-0 h-full w-full object-cover" />
            <Glass className="absolute inset-x-4 bottom-4 rounded-2xl px-4 py-3 text-sm text-[#111214]">Brand designer · Creative partner · Strategist</Glass>
          </div>
        </motion.div>
        <motion.div {...reveal} className="flex flex-col justify-center">
          <h2 className="font-display text-3xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">I don't decorate companies. I help them decide who they are.</h2>
          <div className="mt-6 max-w-lg space-y-4 text-lg leading-relaxed text-[var(--muted)]">
            <p>Most founders don't have a design problem. They have a clarity problem that manifests as a design problem. My approach begins with the thought process, then make it impossible to ignore.</p>
            <p>I work with a small number of teams at a time, so the person you meet on the first call is the person doing the work.</p>
          </div>
          <ul className="mt-8 grid gap-3 text-sm sm:grid-cols-3">
            {["Strategy first, pixels second", "One senior hand, start to finish", "Honest feedback, early"].map((t) => <Glass as="li" key={t} className="rounded-2xl p-4 font-medium">{t}</Glass>)}
          </ul>
        </motion.div>
      </section>

      {/* process */}
      <section id="process" className="mx-auto max-w-5xl px-6 pb-28">
        <motion.h2 {...reveal} className="font-display max-w-xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">Four steps from fuzzy to unmistakable.</motion.h2>
        <div ref={procRef} className="relative mt-14 pl-12 sm:pl-16">
          <div className="absolute bottom-2 left-[1.15rem] top-2 w-px bg-[var(--line)] sm:left-[1.4rem]" />
          <motion.div style={{ scaleY: pp, transformOrigin: "top" }} className="absolute bottom-2 left-[1.15rem] top-2 w-px bg-[var(--fg)] sm:left-[1.4rem]" />
          {PROCESS.map(([t, d], i) => (
            <motion.div key={t} {...reveal} className="relative pb-14 last:pb-0">
              <span className="absolute -left-12 top-0 grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] bg-[var(--card)] font-display text-sm font-semibold sm:-left-16 sm:h-11 sm:w-11">{i + 1}</span>
              <h3 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{t}</h3>
              <p className="mt-2 max-w-lg text-[var(--muted)]">{d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* services */}
      <section id="services" className="mx-auto max-w-5xl px-6 pb-28">
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">How I help</h2>
        <ul className="mt-8">
          {SERVICES.map(([title, desc]) => (
            <motion.li key={title} initial="rest" whileHover="hover" className="flex cursor-default flex-col gap-1 border-t border-[var(--line)] py-7 sm:flex-row sm:items-baseline sm:justify-between">
              <motion.span variants={{ rest: { x: 0 }, hover: { x: 14 } }} transition={spring} className="font-display text-2xl tracking-tight sm:text-3xl">{title}</motion.span>
              <span className="max-w-sm text-[var(--muted)]">{desc}</span>
            </motion.li>
          ))}
          <li className="border-t border-[var(--line)]" />
        </ul>
      </section>

      {/* testimonials */}
      <section id="kind-words" className="pb-28">
        <div className="mx-auto max-w-5xl px-6">
          <motion.h2 {...reveal} className="font-display max-w-xl text-3xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">What founders say after we ship.</motion.h2>
          <p className="mt-3 text-sm text-[var(--muted)]">Drag to browse.</p>
        </div>
        <div ref={quoteBox} className="mx-auto mt-10 max-w-5xl overflow-hidden px-6">
          <motion.div ref={quoteRow} drag="x" dragConstraints={{ left: -dragW, right: 0 }} dragElastic={0.12} className="flex w-max cursor-grab gap-5 active:cursor-grabbing">
            {QUOTES.map((q, i) => (
              <Glass key={i} whileHover={{ y: -4 }} className="flex h-72 w-[19rem] shrink-0 flex-col justify-between rounded-[2rem] p-7 sm:w-96">
                <p className="text-lg leading-snug">“{q.q}”</p>
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full text-sm font-semibold text-[#111214]" style={{ background: ["#C4B5FD", "#FDE047", "#BEF264", "#FDA4AF"][i % 4] }}>{q.n[0]}</span>
                  <div className="text-sm"><p className="font-medium">{q.n}</p><p className="text-[var(--muted)]">{q.r}</p></div>
                </div>
              </Glass>
            ))}
          </motion.div>
        </div>
      </section>

      {/* contact CTA */}
      <section className="px-4 pb-4 pt-0">
        <motion.div initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-5xl rounded-[2.5rem] bg-[var(--fg)] px-8 py-20 text-center text-[var(--bg)] sm:py-28">
          <h2 className="font-display mx-auto max-w-2xl text-4xl font-semibold leading-[1.02] tracking-tight sm:text-6xl">Your next chapter deserves a sharper story.</h2>
          <p className="mx-auto mt-6 max-w-md opacity-60">Share where the company is and where it needs to be. I'll tell you honestly whether I can help.</p>
          <div className="mt-10"><Magnetic><Link to="/contact" className="inline-flex rounded-full bg-[var(--bg)] px-8 py-4 font-medium text-[var(--fg)]">Work with me</Link></Magnetic></div>
        </motion.div>
      </section>

      {/* game: last section before the footer */}
      <section id="play" className="mx-auto max-w-5xl px-6 pb-8 pt-28"><JellyGame /></section>
        <p className="mx-auto max-w-5xl px-6 pb-32 pt-8 text-sm text-[var(--muted)] sm:pb-8">© {new Date().getFullYear()} Elias E.</p>
    </Layout>
  );
}