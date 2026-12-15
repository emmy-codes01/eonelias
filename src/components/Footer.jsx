// Footer.jsx — the reveal footer, now alive.
//  · Word pills drop in with real physics (matter-js). Grab them, fling them, stack them. Soft ticks play once you've touched one.
//  · The giant "Elias E." stretches AND gets heavier as the cursor passes (variable-font weight).
//  · A marquee speeds up and reverses with your scroll.
//  · Googly eyes that watch the cursor and blink.
//  · Click the email to copy it, with a little confetti pop.
// Install:  npm i matter-js
// For the weight effect, load Archivo as a variable font in Layout.jsx's CSS @import:
//   family=Archivo:wght@100..900
// Usage (Layout.jsx):  import Footer from "./Footer";   …   <Footer email={EMAIL} />

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence, motion, useAnimationFrame, useMotionValue, useReducedMotion,
  useScroll, useSpring, useTransform, useVelocity,
} from "motion/react";
import Matter from "matter-js";

const COLORS = ["#C4B5FD", "#FDE047", "#BEF264", "#FDA4AF"];
const WORDS = [ // [label, background, text]
  ["Strategy", "#C4B5FD", "#111214"],
  ["Identity", "#FDE047", "#111214"],
  ["Naming", "#FDA4AF", "#111214"],
  ["Motion", "#7DD3FC", "#111214"],
  ["Systems", "#FDBA74", "#111214"],
  ["Art direction", "#F2F2EE", "#111214"],
  ["Say hi", "#111214", "#F2F2EE"],
];
const MARQUEE = ["Let's build something sharp", "Open to new partnerships", "Brands that last"];

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ───────────── giant wordmark: stretch + weight ───────────── */

function Letter({ ch, mx }) {
  const ref = useRef(null);
  const prox = useTransform(mx, (v) => {
    const el = ref.current;
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    return Math.max(0, 1 - Math.abs(v - (r.left + r.width / 2)) / 260);
  });
  const scaleY = useSpring(useTransform(prox, (p) => 1 + p * 0.55), { stiffness: 220, damping: 14, mass: 0.6 });
  const fontWeight = useSpring(useTransform(prox, (p) => 500 + p * 400), { stiffness: 200, damping: 20 });
  return (
    <motion.span ref={ref} style={{ scaleY, fontWeight, transformOrigin: "50% 100%" }} className="inline-block">
      {ch === " " ? "\u00A0" : ch}
    </motion.span>
  );
}

/* ───────────── scroll-reactive marquee ───────────── */

function Marquee() {
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const smooth = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(smooth, [-2000, 0, 2000], [-5, 0, 5]);
  const dir = useRef(1);
  const x = useTransform(base, (v) => `${v}%`);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const b = boost.get();
    if (b < -0.05) dir.current = -1; else if (b > 0.05) dir.current = 1;
    const next = base.get() + dir.current * (2.2 + Math.abs(b) * 2) * (delta / 1000);
    base.set((((next % 50) + 50) % 50) - 50); // wrap inside [-50, 0)
  });

  const copy = [...MARQUEE, ...MARQUEE].map((t, i) => (
    <span key={i} className="flex items-center gap-8 pr-8">
      <span className="font-display text-[clamp(1.75rem,5vw,3.5rem)] font-bold tracking-tight"
        style={i % 2 ? undefined : { WebkitTextStroke: "1.5px #111214", color: "transparent" }}>{t}</span>
      <span aria-hidden="true" className="text-2xl">✦</span>
    </span>
  ));
  return (
    <div className="relative z-[1] overflow-hidden" aria-hidden="true">
      <motion.div style={{ x }} className="flex w-max whitespace-nowrap">{copy}{copy}</motion.div>
    </div>
  );
}

/* ───────────── googly eyes ───────────── */

function Eyes() {
  const pupils = useRef([]);
  useEffect(() => {
    const move = (e) => pupils.current.forEach((p) => {
      if (!p) return;
      const r = p.parentElement.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160) * 6;
      p.style.transform = `translate(${(dx / d) * k}px, ${(dy / d) * k}px)`;
    });
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <div className="flex shrink-0 gap-1.5" aria-hidden="true">
      {[0, 1].map((i) => (
        <motion.span key={i} className="grid h-8 w-8 place-items-center rounded-full bg-white shadow-[inset_0_-2px_4px_rgba(0,0,0,.12)]"
          animate={{ scaleY: [1, 0.08, 1] }} transition={{ duration: 0.22, repeat: Infinity, repeatDelay: 3.4 }}>
          <span ref={(el) => { pupils.current[i] = el; }} className="h-3 w-3 rounded-full bg-[#111214]" />
        </motion.span>
      ))}
    </div>
  );
}

/* ───────────── copy-email chip with confetti ───────────── */

function CopyEmail({ email }) {
  const [copied, setCopied] = useState(false);
  const [bursts, setBursts] = useState([]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(email); } catch { window.location.href = `mailto:${email}`; return; }
    try { navigator.vibrate?.(12); } catch {}
    const id = Date.now();
    setCopied(true); setBursts((b) => [...b, id]);
    setTimeout(() => setCopied(false), 1800);
    setTimeout(() => setBursts((b) => b.filter((x) => x !== id)), 900);
  };
  return (
    <div className="relative">
      <motion.button type="button" onClick={copy} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.94 }} aria-label={`Copy email address ${email}`}
        className="lg rounded-full px-4 py-3 text-sm font-semibold">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={copied ? "c" : "e"} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.15 }} className="block">
            {copied ? "Copied ✓" : email}
          </motion.span>
        </AnimatePresence>
      </motion.button>
      {bursts.map((id) => Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <motion.span key={`${id}-${i}`} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-2 w-2 rounded-full" style={{ background: COLORS[i % 4] }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }} animate={{ x: Math.cos(a) * 70, y: Math.sin(a) * 70 - 10, opacity: 0, scale: 0.4 }} transition={{ duration: 0.7, ease: "easeOut" }} />
        );
      }))}
    </div>
  );
}

/* ───────────── physics word pills ───────────── */

function Pills({ boxRef }) {
  const reduce = useReducedMotion();
  const els = useRef([]);

  useEffect(() => {
    if (reduce) return undefined;
    const box = boxRef.current;
    const { Engine, Bodies, Body, Composite, Constraint, Events } = Matter;
    const engine = Engine.create({ gravity: { x: 0, y: 1.1 } });
    const world = engine.world;
    let bodies = [], walls = [], raf = 0, running = false, built = false, last = 0;
    let audio = null, lastTick = 0;
    const drag = { c: null, i: -1 };

    const ensureAudio = () => {
      try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume?.(); } catch {}
    };
    const tickSound = (v) => {
      if (!audio) return;
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
      o.type = "triangle"; o.frequency.value = 220 + Math.random() * 380;
      g.gain.setValueAtTime(Math.min(0.05, v * 0.006), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.08);
    };
    Events.on(engine, "collisionStart", (ev) => {
      const now = performance.now();
      if (!audio || now - lastTick < 45) return;
      for (const p of ev.pairs) {
        const v = Math.hypot(p.bodyA.velocity.x - p.bodyB.velocity.x, p.bodyA.velocity.y - p.bodyB.velocity.y);
        if (v > 2.5) { tickSound(v); lastTick = now; break; }
      }
    });

    const sizeWalls = () => {
      Composite.remove(world, walls);
      const w = box.clientWidth, h = box.clientHeight, t = 200;
      const floor = h - (window.innerWidth < 640 ? 170 : 88); // keep clear of the bottom row
      walls = [
        Bodies.rectangle(w / 2, floor + t / 2, w * 2, t, { isStatic: true }),
        Bodies.rectangle(-t / 2, h / 2 - 300, t, h * 3, { isStatic: true }),
        Bodies.rectangle(w + t / 2, h / 2 - 300, t, h * 3, { isStatic: true }),
      ];
      Composite.add(world, walls);
    };

    const build = (revealed) => {
      const w = box.clientWidth, h = box.clientHeight, topY = h * (1 - revealed);
      bodies = els.current.map((el, i) => {
        const bw = el.offsetWidth, bh = el.offsetHeight;
        const b = Bodies.rectangle(bw / 2 + 20 + Math.random() * Math.max(10, w - bw - 40), topY - 40 - i * 55, bw, bh, {
          chamfer: { radius: bh / 2 }, restitution: 0.5, friction: 0.15, frictionAir: 0.012, density: 0.002, angle: (Math.random() - 0.5) * 0.6,
        });
        b.plugin = { el, bw, bh };
        Body.setVelocity(b, { x: (Math.random() - 0.5) * 3, y: 0 });
        el.style.opacity = "1";
        return b;
      });
      Composite.add(world, bodies);
      built = true;
    };

    const tick = (now) => {
      Engine.update(engine, Math.min(now - last, 32)); last = now;
      for (const b of bodies) {
        const { el, bw, bh } = b.plugin;
        el.style.transform = `translate3d(${b.position.x - bw / 2}px, ${b.position.y - bh / 2}px, 0) rotate(${b.angle}rad)`;
      }
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(tick); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    // wake up once the footer is about a third revealed; sleep again when it's off screen
    const onScroll = () => {
      const remaining = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
      const revealed = clamp(1 - remaining / box.clientHeight, 0, 1);
      if (revealed > 0.35) { if (!built) { sizeWalls(); build(revealed); } start(); }
      else if (revealed < 0.02) stop();
    };
    const onResize = () => { if (built) sizeWalls(); onScroll(); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    onScroll();

    // dragging (per pill, so the rest of the footer still scrolls normally on touch)
    const cleanups = els.current.map((el, i) => {
      const pos = (e) => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      const down = (e) => {
        if (!built) return;
        ensureAudio();
        el.setPointerCapture(e.pointerId);
        const b = bodies[i], p = pos(e), dx = p.x - b.position.x, dy = p.y - b.position.y, c = Math.cos(b.angle), s = Math.sin(b.angle);
        drag.i = i;
        drag.c = Constraint.create({ pointA: p, bodyB: b, pointB: { x: dx * c + dy * s, y: -dx * s + dy * c }, stiffness: 0.12, damping: 0.2, length: 0 });
        Composite.add(world, drag.c);
        el.style.cursor = "grabbing"; el.style.zIndex = "20";
        try { navigator.vibrate?.(6); } catch {}
      };
      const move = (e) => { if (drag.c && drag.i === i) drag.c.pointA = pos(e); };
      const up = () => {
        if (drag.i !== i) return;
        if (drag.c) Composite.remove(world, drag.c);
        drag.c = null; drag.i = -1; el.style.cursor = "grab"; el.style.zIndex = "";
      };
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      return () => {
        el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
      };
    });

    return () => {
      stop();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      cleanups.forEach((f) => f());
      Events.off(engine);
      Composite.clear(world, false);
      Engine.clear(engine);
      audio?.close?.();
    };
  }, [reduce, boxRef]);

  const pill = (w, bg, fg, i, extra) => (
    <div key={w} ref={(el) => { els.current[i] = el; }}
      className={`select-none whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold sm:px-5 sm:py-2.5 sm:text-sm ${extra}`}
      style={{ background: bg, color: fg, touchAction: "none", boxShadow: "0 8px 20px -8px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.5)" }}>
      {w}
    </div>
  );

  if (reduce) {
    return <div className="relative z-[1] flex flex-wrap gap-2 px-6">{WORDS.map(([w, bg, fg], i) => pill(w, bg, fg, i, ""))}</div>;
  }
  return (
    <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
      {WORDS.map(([w, bg, fg], i) => pill(w, bg, fg, i, "pointer-events-auto absolute left-0 top-0 cursor-grab opacity-0"))}
    </div>
  );
}

/* ───────────── footer ───────────── */

export default function Footer({ email }) {
  const mx = useMotionValue(-9999);
  const boxRef = useRef(null);
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <footer ref={boxRef} onPointerMove={(e) => mx.set(e.clientX)} onPointerLeave={() => mx.set(-9999)}
      className="fixed inset-x-0 bottom-0 z-0 flex h-[80vh] flex-col justify-between overflow-hidden pb-28 pt-8 text-[#111214] sm:pb-6"
      style={{ background: "var(--foot)" }}>
      <div className="relative z-[1] flex flex-wrap items-start justify-between gap-4 px-6 text-sm font-medium">
        <div className="flex items-center gap-3">
          <Eyes />
          <p className="max-w-[26ch]">You made it to the bottom. Rare. Grab a word and throw it around.</p>
        </div>
        <nav className="flex gap-5">
          <a href={`mailto:${email}`} className="underline-offset-4 hover:underline">Email</a>
          {["LinkedIn", "Instagram", "Medium"].map((l) => <a key={l} href="#" className="underline-offset-4 hover:underline">{l}</a>)}
        </nav>
      </div>

      <Marquee />

      <div aria-label="Elias E." className="font-display relative z-[1] select-none whitespace-nowrap px-6 text-center text-[clamp(3rem,16vw,19rem)] font-bold leading-[0.78] tracking-[-0.05em]">
        {"Elias E.".split("").map((ch, i) => <Letter key={i} ch={ch} mx={mx} />)}
      </div>

      <div className="relative z-[1] flex flex-wrap items-end justify-between gap-4 px-6 text-sm font-medium">
        <div>
          <p>Your time: <span className="tabular-nums">{time}</span></p>
          <p className="opacity-60">I'm either working or asleep. Email works either way.</p>
        </div>
        <div className="flex items-center gap-2">
          <CopyEmail email={email} />
          <motion.button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }} className="lg rounded-full px-5 py-3">
            Back to top ↑
          </motion.button>
        </div>
      </div>

      <Pills boxRef={boxRef} />
    </footer>
  );
}