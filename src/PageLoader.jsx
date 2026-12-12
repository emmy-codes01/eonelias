// PageLoader.jsx — your headshot as loader and site assistant
// Your photo (in a 3D-tilting glass-ringed frame) bounces on a hairline while the line fills with colour
// from the centre outward. The screen splits open like shutters, you leap through, fly to the
// bottom-right corner and stay there as the site companion:
//   · the headshot turns toward the cursor with a parallax depth effect, and gently floats
//   · it nods whenever you reach a new section (<section id="…">) and when it has something to say
//   · every so often you "speak": a small glass message box with a clear next step (see AssistantMessages.jsx)
//   · tap it for quick actions: Start a project · See my work · Play the game
//   · hides itself while the game section is on screen
//   · DRAG it anywhere if it's in the way (position is remembered); Shift + arrow keys move it too
// No text during the loading sequence.
//
//   <PageLoader />   <PageLoader once />   <PageLoader onDone={() => {}} />
// Needs react-router-dom, motion, and your --card / --line / --fg / --bg variables.

import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AssistantBubble, useAssistantMessages } from "./AssistantMessages";
import PHOTO from "./assets/images/pfp2.PNG"; // ← use the same import line as in Home.jsx (path depends on where this file lives)

const COLORS = ["#C4B5FD", "#FDE047", "#BEF264", "#FDA4AF"];
const INK = "#0A0A0B";

/* ───────────── easing / maths ───────────── */

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, k) => a + (b - a) * k;
const expoOut = (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x));
const inOutCubic = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const inOutExpo = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 2 ** (20 * x - 10) / 2 : (2 - 2 ** (-20 * x + 10)) / 2);

const viewport = () => (typeof window === "undefined" ? { w: 1200, h: 800 } : { w: window.innerWidth, h: window.innerHeight });

/* ───────────── master clock ───────────── */

function useClock(running, duration, onEnd, speed = 1) {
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
      const v = (now - start) * speed + offset.current;
      tRef.current = v;
      if (v >= duration) { setT(duration); endRef.current(); return; }
      setT(v);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, duration, speed]);

  const skipTo = useCallback((to) => { if (tRef.current < to) offset.current += to - tRef.current; }, []);
  return [t, skipTo];
}

/* ───────────── loader shell: once / reduced-motion / scroll lock / Esc ───────────── */

function useLoader({ once = false, onDone, duration, skipAt, speed = 1, storageKey = "loader-seen" }) {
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

  const [t, skipTo] = useClock(!gone && !reduce, duration, finish, speed);
  const skip = useCallback(() => skipTo(skipAt), [skipTo, skipAt]);

  useEffect(() => {
    if (gone) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && skip();
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [gone, skip]);

  return { t, gone, skip, reduce };
}

/* ───────────── icon-only skip button ───────────── */

function SkipButton({ onClick, className = "" }) {
  return (
    <button
      type="button"
      aria-label="Skip intro"
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className={`absolute inset-x-0 bottom-6 z-[5] mx-auto grid h-10 w-10 place-items-center rounded-full opacity-50 transition-opacity hover:opacity-100 focus-visible:outline focus-visible:outline-2 ${className}`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m6 6 6 6-6 6M13 6l6 6-6 6" />
      </svg>
    </button>
  );
}

/* ───────────── Headshot ─────────────
   A round photo with a glass-colour ring. It is "3D" through perspective tilt + an inner parallax layer + a moving shine.
   look: [-1..1, -1..1] turn direction (loader phase only) · tiltRef / photoRef / shineRef: driven imperatively by the assistant */

const SIZE = 72;

function Headshot({ look, tiltRef, photoRef, shineRef }) {
  return (
    <div style={{ width: SIZE, height: SIZE, perspective: 420 }}>
      <div
        ref={tiltRef}
        style={{
          width: SIZE, height: SIZE, transformStyle: "preserve-3d", willChange: "transform",
          transform: look ? `rotateX(${-look[1] * 12}deg) rotateY(${look[0] * 16}deg)` : undefined,
        }}
      >
        <div
          className="h-full w-full rounded-full p-[3px]"
          style={{
            background: `conic-gradient(from 200deg, ${COLORS.join(",")}, ${COLORS[0]})`,
            boxShadow: "0 14px 30px -10px rgba(0,0,0,.45), 0 2px 6px rgba(0,0,0,.2)",
          }}
        >
          <div className="relative h-full w-full overflow-hidden rounded-full bg-neutral-800">
            <img ref={photoRef} src={PHOTO} alt="" draggable={false} className="h-full w-full object-cover" style={{ transform: "scale(1.14)" }} />
            <span ref={shineRef} aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full"
              style={{ background: "radial-gradient(circle at 30% 22%, rgba(255,255,255,.45), transparent 58%)" }} />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full" style={{ boxShadow: "inset 0 -10px 18px -8px rgba(0,0,0,.35), inset 0 1.5px 1px rgba(255,255,255,.35)" }} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═════════════ the loader ═════════════ */

const MENU = [
  { label: "Start a project", to: "/contact" },
  { label: "See my work", to: "/work" },
  { label: "Play the game", hash: "play" },
];
const RESET = { label: "Back to corner", reset: true }; // only shown once it has been moved

const JW = 84, JH = 78; // box the headshot lives in
const ASSIST_SCALE = 0.95; // size of the assistant relative to the loader version
const MARGIN = 20; // distance from the screen corner
const VW = JW * ASSIST_SCALE, VH = JH * ASSIST_SCALE; // on-screen size of the assistant
const POS_KEY = "assistant-pos"; // where the dragged position is remembered
const SOFT = 0.3; // how much squash & stretch a human face gets (1 = full cartoon, 0 = none)

const LOAD_FROM = 600;
const LOAD_TO = 3000;
const CROUCH_AT = 3000;
const SHUTTER_AT = 3350; // also the moment of the leap
const SHUTTER_MS = 1000;
const FLY_AT = 3750;
const LAND_AT = 4550;
const DUR = 5000;

const clampPos = (x, y) => {
  const { w, h } = viewport();
  return { x: clamp(x, 8 - w + MARGIN + VW, MARGIN - 8), y: clamp(y, 8 - h + MARGIN + VH, MARGIN - 8) };
};
const loadPos = () => {
  try { const q = JSON.parse(localStorage.getItem(POS_KEY)); if (q && Number.isFinite(q.x) && Number.isFinite(q.y)) return clampPos(q.x, q.y); } catch {}
  return { x: 0, y: 0 };
};
const savePos = (q) => {
  try { if (!q.x && !q.y) localStorage.removeItem(POS_KEY); else localStorage.setItem(POS_KEY, JSON.stringify(q)); } catch {}
};

const squashAt = (u) => 1 - 0.26 * (Math.max(0, 1 - u / 0.2) + Math.max(0, (u - 0.85) / 0.15)) + 0.12 * Math.sin(Math.PI * u);

export default function PageLoader({ once = false, onDone }) {
  const { t, gone: done, skip, reduce } = useLoader({ once, onDone, duration: DUR, skipAt: CROUCH_AT });
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const rootRef = useRef(null);
  const squashRef = useRef(null);
  const tiltRef = useRef(null);
  const photoRef = useRef(null);
  const shineRef = useRef(null);
  const hopRef = useRef(() => {});
  const [pos, setPos] = useState(loadPos);
  const [grab, setGrab] = useState(false);
  const posRef = useRef(pos);
  const dragRef = useRef(null);
  const grabRef = useRef(false);
  const dvx = useRef(0);
  const justDragged = useRef(false);
  const reduceRef = useRef(reduce);
  reduceRef.current = reduce;

  const { msg, typing, dismiss } = useAssistantMessages({
    active: done && !hidden,
    blocked: open || grab || hidden,
    onShow: () => hopRef.current(),
  });

  /* ───────────── assistant behaviour (after the loader) ───────────── */

  useEffect(() => {
    if (!done) return undefined;
    const sq = squashRef.current, tilt = tiltRef.current, photo = photoRef.current, shine = shineRef.current;
    if (!sq || !tilt || !photo || !shine) return undefined;
    const still = !!reduceRef.current;

    let raf, hopT0 = -1e9, sv = 0, dvs = 0, lastY = window.scrollY, armed = false;
    const cur = { x: 0, y: 0 };
    const mouse = { x: null, y: null };
    hopRef.current = () => { if (!still) hopT0 = performance.now(); };

    const onMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onScroll = () => { const y = window.scrollY; sv += y - lastY; lastY = y; };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    // nod when a new section comes into view; hide during the game
    const armTimer = setTimeout(() => { armed = true; }, 1200);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.target.id === "play") setHidden(en.isIntersecting);
          else if (en.isIntersecting && armed) hopRef.current();
        });
      },
      { threshold: 0.45 }
    );
    document.querySelectorAll("section[id]").forEach((s) => io.observe(s));

    const frame = (now) => {
      sv *= 0.86;
      const v = clamp(sv / 60, -1, 1);
      const bob = still ? 0 : Math.sin(now / 650) * 2.5;

      const hu = (now - hopT0) / 650;
      let hy = 0, hs = 1;
      if (hu >= 0 && hu < 1) { hy = -22 * 4 * hu * (1 - hu); hs = squashAt(hu); }

      dvs += (dvx.current - dvs) * 0.3;
      dvx.current *= 0.6;
      const g = grabRef.current ? 1 : 0;
      const sy = 1 + ((1 + Math.abs(v) * 0.16) * hs * (1 + 0.06 * g) - 1) * SOFT;
      const sx = sy ** -0.7;
      const roll = -v * 4 + clamp(dvs * 0.7, -14, 14) * g;
      sq.style.transform = `translateY(${bob * (1 - g) + hy}px) rotate(${roll}deg) scale(${sx}, ${sy})`;

      // turn toward the cursor (or sway gently when there is none)
      let lx = 0, ly = 0;
      if (mouse.x !== null && !still) {
        const r = sq.getBoundingClientRect();
        const dx = mouse.x - (r.left + r.width / 2);
        const dy = mouse.y - (r.top + r.height / 2);
        const dist = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, dist / 220);
        lx = (dx / dist) * k;
        ly = (dy / dist) * k;
      } else if (!still) {
        lx = Math.sin(now / 1800) * 0.35;
        ly = Math.sin(now / 2300) * 0.15;
      }
      cur.x += (lx - cur.x) * 0.12;
      cur.y += (ly - cur.y) * 0.12;
      const ry = cur.x * 16, rx = -cur.y * 12;
      tilt.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      photo.style.transform = `scale(1.14) translate(${-ry * 0.3}px, ${-rx * 0.3}px)`; // inner layer slides = depth
      shine.style.background = `radial-gradient(circle at ${50 + ry * 2.2}% ${30 - rx * 2.2}%, rgba(255,255,255,.5), transparent 58%)`;

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(armTimer);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, [done]);

  // close the menu on outside click / Esc
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!rootRef.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("pointerdown", onDown); window.removeEventListener("keydown", onKey); };
  }, [open]);

  useEffect(() => { if (hidden) setOpen(false); }, [hidden]);

  /* ───────────── dragging ───────────── */

  const move = (q) => { posRef.current = q; setPos(q); };
  const commit = (q) => { move(q); savePos(q); };

  useEffect(() => {
    const onResize = () => move(clampPos(posRef.current.x, posRef.current.y));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const onPointerDown = (e) => {
    if (!done || e.button > 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = { sx: e.clientX, sy: e.clientY, ox: posRef.current.x, oy: posRef.current.y, lx: e.clientX, moved: false };
  };
  const onPointerMove = (e) => {
    const d = dragRef.current;
    if (!d) return;
    const mx = e.clientX - d.sx, my = e.clientY - d.sy;
    if (!d.moved) {
      if (Math.hypot(mx, my) < 6) return;
      d.moved = true; grabRef.current = true; setGrab(true); setOpen(false);
    }
    dvx.current = e.clientX - d.lx; d.lx = e.clientX;
    move(clampPos(d.ox + mx, d.oy + my));
  };
  const endDrag = () => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d?.moved) return;
    grabRef.current = false; setGrab(false);
    justDragged.current = true; setTimeout(() => { justDragged.current = false; }, 60);
    savePos(posRef.current);
    hopRef.current();
  };
  const onClick = () => {
    if (justDragged.current) return;
    hopRef.current();
    setOpen((v) => !v);
  };
  const onKeyDown = (e) => {
    if (!e.shiftKey || !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    const step = 24;
    const kx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
    const ky = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
    commit(clampPos(posRef.current.x + kx, posRef.current.y + ky));
  };

  /* ───────────── loader-phase pose ───────────── */

  const { w: W, h: H } = viewport();
  const cx = W / 2, cy = H / 2;
  const AX_C = cx + JW / 2, AY_C = cy + 5; // bottom-right corner of the box when standing on the line
  const AX_T = W - MARGIN, AY_T = H - MARGIN;
  const TX = AX_T + pos.x, TY = AY_T + pos.y;

  let ax = AX_C, ay = AY_C, s = 1, sy = 1, rot = 0, look = [0.4, 0.1];
  if (!done) {
    if (t < LOAD_FROM) {
      const u = seg(t, 0, LOAD_FROM);
      ay = AY_C - (H / 2 + 140) * (1 - u * u);
      sy = 1.12;
      look = [0.4, 0.7];
    } else if (t < CROUCH_AT) {
      const k = ((t - LOAD_FROM) / 700) % 1;
      ay = AY_C - 80 * 4 * k * (1 - k);
      sy = squashAt(k);
      rot = lerp(-4, 4, k);
      look = [0.3, k < 0.5 ? -0.4 : 0.4];
    } else if (t < SHUTTER_AT) {
      sy = lerp(0.74, 0.6, inOutCubic(seg(t, CROUCH_AT, SHUTTER_AT)));
      look = [0.2, -0.7];
    } else if (t < FLY_AT) {
      const u = seg(t, SHUTTER_AT, FLY_AT);
      ay = AY_C - 150 * expoOut(u);
      sy = lerp(1.3, 1.12, u);
      look = [0, -1];
    } else if (t < LAND_AT) {
      const u = seg(t, FLY_AT, LAND_AT);
      const e = inOutCubic(u);
      ax = lerp(AX_C, TX, e);
      ay = lerp(AY_C - 150, TY, e) - 70 * Math.sin(Math.PI * u);
      s = lerp(1, ASSIST_SCALE, e);
      rot = lerp(-12, 10, u);
      look = [-0.6, 0.2];
    } else {
      const u = seg(t, LAND_AT, DUR);
      ax = TX; ay = TY - 22 * 4 * u * (1 - u); s = ASSIST_SCALE;
      sy = squashAt(u);
      look = [-0.6, 0];
    }
  }
  sy = 1 + (sy - 1) * SOFT; // a person is not a jelly: keep the squash subtle
  const sx = sy ** -0.7;
  const dx = ax - TX, dy = ay - TY;

  /* ───────────── overlay (line + shutters) ───────────── */

  const o = inOutExpo(seg(t, SHUTTER_AT, SHUTTER_AT + SHUTTER_MS));
  const L = Math.min(W * 0.8, 480);
  const draw = expoOut(seg(t, 0, 600));
  const p = inOutCubic(seg(t, LOAD_FROM, LOAD_TO));
  const flare = seg(t, CROUCH_AT, SHUTTER_AT);
  const lineOpacity = 1 - seg(t, SHUTTER_AT, SHUTTER_AT + 150);

  const jcx = W - MARGIN + pos.x - VW / 2, jcy = H - MARGIN + pos.y - VH / 2; // where the headshot is on screen
  const menuAbove = jcy > H / 2;
  const menuRight = jcx > W / 2;
  const items = pos.x || pos.y ? [...MENU, RESET] : MENU;
  const ABOVE_OFFSET = Math.round(VH + 10); // gap between the container's bottom edge and the box above the headshot

  const go = (item) => {
    setOpen(false);
    if (item.reset) commit({ x: 0, y: 0 });
    if (item.hash) document.getElementById(item.hash)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <>
      {!done && (
        <div className="fixed inset-0 z-[100] text-white" role="status" aria-live="polite" aria-label="Loading" onClick={skip} style={{ pointerEvents: t >= SHUTTER_AT ? "none" : "auto" }}>
          <div className="absolute inset-x-0 top-0 h-1/2" style={{ background: INK, transform: `translateY(${-o * 101}%)` }} />
          <div className="absolute inset-x-0 bottom-0 h-1/2" style={{ background: INK, transform: `translateY(${o * 101}%)` }} />
          <div className="absolute left-1/2 top-1/2" style={{ opacity: lineOpacity }}>
            <div className="absolute h-px bg-white" style={{ width: L, left: -L / 2, opacity: 0.18, transform: `scaleX(${draw})` }} />
            <div
              className="absolute"
              style={{
                width: L * p,
                height: 2,
                left: (-L * p) / 2,
                top: -0.5,
                background: `linear-gradient(90deg, ${COLORS.join(",")})`,
                boxShadow: `0 0 ${10 + 30 * flare}px rgba(196,181,253,${0.3 + 0.5 * flare})`,
              }}
            />
          </div>
          {t < CROUCH_AT && <SkipButton onClick={skip} className="text-white" />}
        </div>
      )}

      {/* headshot — one element that is the loader mascot first and the assistant afterwards */}
      <div
        ref={rootRef}
        className="fixed bottom-5 right-5 z-[110]"
        style={{
          width: JW,
          height: JH,
          opacity: done && hidden ? 0 : 1,
          pointerEvents: done && !hidden ? "auto" : "none",
          transition: done ? "opacity .3s" : undefined,
          transform: `translate(${pos.x}px, ${pos.y}px)`,
          willChange: grab ? "transform" : undefined,
        }}
      >
        <div style={{ transformOrigin: "100% 100%", transform: done ? `scale(${ASSIST_SCALE})` : `translate(${dx}px, ${dy}px) scale(${s})` }}>
          <button
            type="button"
            disabled={!done}
            aria-label="Open quick actions"
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={onClick}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={onKeyDown}
            className="grid select-none place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--fg)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--bg)]"
            style={{ width: JW, height: JH, touchAction: "none", cursor: grab ? "grabbing" : "grab" }}
          >
            <div ref={squashRef} style={done ? { transformOrigin: "50% 93.6%" } : { transformOrigin: "50% 93.6%", transform: `rotate(${rot}deg) scale(${sx}, ${sy})` }}>
              <Headshot look={done ? undefined : look} tiltRef={tiltRef} photoRef={photoRef} shineRef={shineRef} />
            </div>
          </button>
        </div>

        <AnimatePresence>
          {done && open && (
            <motion.div
              role="menu"
              initial={{ opacity: 0, y: menuAbove ? 10 : -10, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: menuAbove ? 6 : -6, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              style={{
                transformOrigin: `${menuRight ? "100%" : "0%"} ${menuAbove ? "100%" : "0%"}`,
                ...(menuAbove ? { bottom: ABOVE_OFFSET } : { top: "calc(100% + 10px)" }),
                ...(menuRight ? { right: 0 } : { left: 20 }),
              }}
              className="lg absolute w-52 rounded-3xl p-2 text-[var(--fg)]"
            >
              {items.map((item) =>
                item.to ? (
                  <Link key={item.label} to={item.to} role="menuitem" onClick={() => go(item)} className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition-colors hover:bg-[var(--line)]">
                    {item.label}<span aria-hidden="true">↗</span>
                  </Link>
                ) : (
                  <button key={item.label} type="button" role="menuitem" onClick={() => go(item)} className="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-sm font-medium transition-colors hover:bg-[var(--line)]">
                    {item.label}<span aria-hidden="true">{item.reset ? "↺" : "↓"}</span>
                  </button>
                )
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <AssistantBubble msg={msg} typing={typing} above={menuAbove} right={menuRight} onDismiss={dismiss} avatar={PHOTO} offset={ABOVE_OFFSET} />
      </div>
    </>
  );
}