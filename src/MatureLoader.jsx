// MatureLoader.jsx — a quiet, photo-free loading screen
// A hairline draws across the centre, colour fills it outward from the middle, the glow settles,
// and the screen parts like shutters to reveal the page. No mascot, no bounce, no text.
//
//   <MatureLoader />   <MatureLoader once />   <MatureLoader onDone={() => {}} />
//
// Self-contained: needs react and motion (for useReducedMotion) only.
// Click anywhere or press Esc to skip. Respects prefers-reduced-motion.

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

const COLORS = ["#C4B5FD", "#FDE047", "#BEF264", "#FDA4AF"];
const INK = "#0A0A0B";

/* ───────────── easing / maths ───────────── */

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const expoOut = (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x));
const inOutSine = (x) => -(Math.cos(Math.PI * x) - 1) / 2;
const inOutExpo = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 2 ** (20 * x - 10) / 2 : (2 - 2 ** (-20 * x + 10)) / 2);

const viewport = () => (typeof window === "undefined" ? { w: 1200, h: 800 } : { w: window.innerWidth, h: window.innerHeight });

/* ───────────── timeline (ms) ───────────── */

const DRAW_END = 700; // hairline finishes drawing
const FILL_FROM = 500; // colour starts spreading from the centre
const FILL_TO = 2800; // colour reaches both ends
const OPEN_AT = 3200; // shutters begin to part
const OPEN_MS = 1100;
const DUR = OPEN_AT + OPEN_MS + 100;

/* ───────────── master clock ───────────── */

function useClock(running, duration, onEnd) {
  const [t, setT] = useState(0);
  const tRef = useRef(0);
  const offset = useRef(0);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;

  useEffect(() => {
    if (!running) return undefined;
    let raf, start;
    const tick = (now) => {
      start ??= now;
      const v = now - start + offset.current;
      tRef.current = v;
      if (v >= duration) { setT(duration); endRef.current(); return; }
      setT(v);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, duration]);

  const skipTo = useCallback((to) => { if (tRef.current < to) offset.current += to - tRef.current; }, []);
  return [t, skipTo];
}

/* ───────────── the loader ───────────── */

export default function MatureLoader({ once = false, onDone, storageKey = "mature-loader-seen" }) {
  const reduce = useReducedMotion();
  const [gone, setGone] = useState(() => {
    if (once) { try { return !!sessionStorage.getItem(storageKey); } catch {} }
    return false;
  });
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  const finish = useCallback(() => {
    setGone(true);
    try { sessionStorage.setItem(storageKey, "1"); } catch {}
    doneRef.current?.();
  }, [storageKey]);

  useEffect(() => { if (reduce) setGone(true); }, [reduce]);

  const [t, skipTo] = useClock(!gone && !reduce, DUR, finish);
  const skip = useCallback(() => skipTo(FILL_TO), [skipTo]); // jumps to the hold, then the reveal plays normally

  // scroll lock + Esc to skip
  useEffect(() => {
    if (gone) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && skip();
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [gone, skip]);

  if (gone) return null;

  const { w: W } = viewport();
  const L = Math.min(W * 0.8, 520); // line length
  const draw = expoOut(seg(t, 0, DRAW_END)); // hairline growing out from the centre
  const p = inOutSine(seg(t, FILL_FROM, FILL_TO)); // colour fill 0 → 1
  const settle = seg(t, FILL_TO, OPEN_AT); // glow swells just before the shutters part
  const open = inOutExpo(seg(t, OPEN_AT, OPEN_AT + OPEN_MS));
  const lineOpacity = 1 - seg(t, OPEN_AT, OPEN_AT + 220);
  const headOpacity = p > 0.002 ? 1 - seg(p, 0.92, 1) : 0; // the two leading points fade as the ends are reached

  // colours stay fixed in space and get uncovered from the middle:
  // the bar is centred, and its gradient is pinned to the full line length
  const gradient = {
    width: L * p,
    left: (-L * p) / 2,
    backgroundImage: `linear-gradient(90deg, ${COLORS.join(",")})`,
    backgroundSize: `${L}px 100%`,
    backgroundPosition: "50% 0",
    backgroundRepeat: "no-repeat",
  };

  return (
    <div
      className="fixed inset-0 z-[100] text-white"
      role="status"
      aria-live="polite"
      aria-label="Loading"
      onClick={skip}
      style={{ pointerEvents: t >= OPEN_AT ? "none" : "auto" }}
    >
      {/* shutters */}
      <div
        className="absolute inset-x-0 top-0 h-1/2"
        style={{ background: INK, borderBottom: "1px solid rgba(255,255,255,.06)", transform: `translateY(${-open * 101}%)` }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-1/2"
        style={{ background: INK, borderTop: "1px solid rgba(255,255,255,.06)", transform: `translateY(${open * 101}%)` }}
      />

      {/* line */}
      <div className="absolute left-1/2 top-1/2" style={{ opacity: lineOpacity }}>
        {/* track */}
        <div
          className="absolute h-px bg-white"
          style={{ width: L, left: -L / 2, opacity: 0.16, transform: `scaleX(${draw})` }}
        />
        {/* soft glow under the colour */}
        <div
          className="absolute"
          style={{
            ...gradient,
            height: 2,
            top: -0.5,
            filter: "blur(9px)",
            opacity: 0.28 + 0.5 * settle,
            transform: `scaleY(${1 + 3 * settle})`,
          }}
        />
        {/* colour */}
        <div className="absolute" style={{ ...gradient, height: 2, top: -0.5 }} />
        {/* leading points */}
        {[-1, 1].map((side) => (
          <span
            key={side}
            aria-hidden="true"
            className="absolute rounded-full bg-white"
            style={{
              width: 4,
              height: 4,
              top: -1.5,
              left: side * ((L * p) / 2) - 2,
              opacity: headOpacity,
              boxShadow: "0 0 10px 2px rgba(255,255,255,.55)",
            }}
          />
        ))}
      </div>

      {/* skip (icon only) */}
      {t < FILL_TO && (
        <button
          type="button"
          aria-label="Skip intro"
          onClick={(e) => { e.stopPropagation(); skip(); }}
          className="absolute inset-x-0 bottom-6 z-[5] mx-auto grid h-10 w-10 place-items-center rounded-full text-white opacity-40 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 6 6 6-6 6M13 6l6 6-6 6" />
          </svg>
        </button>
      )}
    </div>
  );
}