// Layout.jsx — shared shell: theme, liquid glass, desktop nav, mobile dock, reveal footer.
// Install:  npm i motion lenis react-router-dom   (Tailwind v3/v4 required)

import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import Lenis from "lenis";

export const spring = { type: "spring", stiffness: 260, damping: 26 };
export const EMAIL = "hello@yourdomain.com"; // ← your real address
export const haptic = (p = 10) => { try { navigator.vibrate?.(p); } catch {} };

const MLink = motion.create(Link);

/* ───────────── theme + liquid glass CSS ───────────── */

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=Instrument+Sans:wght@400;500;600&display=swap');
.font-display{font-family:'Bricolage Grotesque',system-ui,sans-serif}
.font-body{font-family:'Instrument Sans',system-ui,sans-serif}
.theme-light{--bg:#F4F4F1;--fg:#111214;--muted:rgba(17,18,20,.62);--line:rgba(17,18,20,.12);--card:#fff;--foot:#C4B5FD;--orb:.55;
  --glass:linear-gradient(135deg,rgba(255,255,255,.88),rgba(236,236,247,.7));--tint:rgba(17,18,20,.06);
  --hl:#fff;--hl2:rgba(255,255,255,.55);--shadow:rgba(30,30,70,.25);--spec:.5}
.theme-dark{--bg:#0E0F12;--fg:#F2F2EE;--muted:rgba(242,242,238,.6);--line:rgba(242,242,238,.14);--card:#17181C;--foot:#BEF264;--orb:.38;
  --glass:linear-gradient(135deg,rgba(62,64,78,.88),rgba(27,28,35,.76));--tint:rgba(255,255,255,.08);
  --hl:rgba(255,255,255,.38);--hl2:rgba(255,255,255,.08);--shadow:rgba(0,0,0,.65);--spec:.22}
.theme-root,.theme-root *{transition:background-color .5s ease,border-color .5s ease,color .5s ease}
html.lenis,html.lenis body{height:auto}.lenis.lenis-smooth{scroll-behavior:auto!important}.lenis.lenis-stopped{overflow:hidden}

/* Liquid glass: dense tint + heavy blur (you never see what's beneath), refracted rim, coloured edge lensing */
.lg{isolation:isolate;background:var(--glass);
  -webkit-backdrop-filter:blur(30px) saturate(210%) brightness(1.04);backdrop-filter:blur(30px) saturate(210%) brightness(1.04);
  box-shadow:
    inset 0 1.5px 1px var(--hl),
    inset 0 -12px 22px -10px var(--hl2),
    inset 10px 10px 26px -14px rgba(110,150,255,.38),
    inset -10px -10px 26px -14px rgba(255,120,190,.32),
    0 14px 36px -12px var(--shadow),0 2px 6px rgba(0,0,0,.08)}
.lg:not(.absolute):not(.fixed):not(.sticky){position:relative}
.lg::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.2px;pointer-events:none;
  background:conic-gradient(from 200deg,rgba(255,255,255,.95),rgba(255,255,255,0) 22%,rgba(120,170,255,.6) 48%,rgba(255,255,255,0) 68%,rgba(255,140,200,.55) 86%,rgba(255,255,255,.95));
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.lg::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:.35;transition:opacity .35s;
  background:radial-gradient(180px circle at var(--mx,30%) var(--my,0%),rgba(255,255,255,var(--spec)),transparent 62%)}
.lg:hover::after{opacity:1}
`;

/* ───────────── primitives ───────────── */

export function Glass({ as = "div", className = "", children, ...rest }) {
  const M = motion[as];
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return <M onPointerMove={move} className={`lg ${className}`} {...rest}>{children}</M>;
}

export function Magnetic({ children, strength = 0.35 }) {
  const ref = useRef(null);
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 });
  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  return (
    <motion.div ref={ref} style={{ x, y }} onMouseMove={move} onMouseLeave={() => { x.set(0); y.set(0); }} className="inline-block">
      {children}
    </motion.div>
  );
}

function ThemeToggle({ dark, onToggle }) {
  return (
    <Glass as="button" onClick={() => { haptic(8); onToggle(); }} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} aria-pressed={dark}
      initial="rest" whileTap="press" className="flex h-9 w-[68px] shrink-0 items-center rounded-full p-1">
      <motion.span layout transition={spring} variants={{ press: { scaleX: 1.35 } }} style={{ marginLeft: dark ? "auto" : 0 }}
        className="grid h-7 w-7 place-items-center rounded-full bg-white text-[#111214] shadow-md">
        {dark ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></svg>
        ) : (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
        )}
      </motion.span>
    </Glass>
  );
}

/* ───────────── mobile dock ───────────── */

const Ico = ({ d }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const DOCK = [
  { key: "home", label: "Home", to: "/", d: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { key: "work", label: "Work", to: "/work", d: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" },
  { key: "about", label: "About", to: "/#about", d: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" },
  { key: "play", label: "Play", to: "/#play", d: "M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z" },
  { key: "contact", label: "Contact", to: "/contact", d: "M3 6h18v12H3zM3 7l9 6 9-6" },
];

function Dock({ dark, onToggle }) {
  const { pathname, hash } = useLocation();
  const active = pathname === "/" ? (hash ? hash.slice(1) : "home") : pathname.split("/")[1];
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (v) => setHidden(v > (scrollY.getPrevious() ?? 0) && v > 240));

  return (
    <motion.div animate={{ y: hidden ? 140 : 0 }} transition={spring}
      className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:hidden">
      <Glass className="w-full max-w-sm rounded-[2rem] p-2">
        <div className="flex items-center justify-between">
          {DOCK.map((it) => {
            const on = active === it.key;
            return (
              <MLink key={it.key} to={it.to} layout transition={spring} onClick={() => haptic(8)} aria-label={it.label} aria-current={on ? "page" : undefined}
                whileTap={{ scale: 0.9 }}
                className={`relative flex h-11 items-center justify-center gap-1.5 rounded-full ${on ? "px-4" : "w-11"} ${on ? "text-[var(--bg)]" : "text-[var(--muted)]"}`}>
                {on && <motion.span layoutId="dock-pill" transition={{ type: "spring", stiffness: 380, damping: 28 }} className="absolute inset-0 rounded-full bg-[var(--fg)] shadow-lg" />}
                <span className="relative z-10"><Ico d={it.d} /></span>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.span key="l" initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }} exit={{ opacity: 0, width: 0 }}
                      className="relative z-10 overflow-hidden whitespace-nowrap text-[13px] font-medium">{it.label}</motion.span>
                  )}
                </AnimatePresence>
              </MLink>
            );
          })}
        </div>
        <div className="mt-2 flex items-center gap-2">
          <MLink to="/contact" whileTap={{ scale: 0.97 }} onClick={() => haptic(8)}
            className="flex flex-1 items-center justify-between rounded-full bg-[var(--tint)] px-5 py-2.5 text-sm font-medium">
            Start a project <span aria-hidden="true">↗</span>
          </MLink>
          <ThemeToggle dark={dark} onToggle={onToggle} />
        </div>
      </Glass>
    </motion.div>
  );
}

/* ───────────── elastic footer ───────────── */

function Letter({ ch, mx }) {
  const ref = useRef(null);
  const raw = useTransform(mx, (v) => {
    const el = ref.current;
    if (!el) return 1;
    const r = el.getBoundingClientRect();
    return 1 + Math.max(0, 1 - Math.abs(v - (r.left + r.width / 2)) / 260) * 0.55;
  });
  const scaleY = useSpring(raw, { stiffness: 220, damping: 14, mass: 0.6 });
  return <motion.span ref={ref} style={{ scaleY, transformOrigin: "50% 100%" }} className="inline-block">{ch === " " ? "\u00A0" : ch}</motion.span>;
}

function Footer() {
  const mx = useMotionValue(-9999);
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <footer onPointerMove={(e) => mx.set(e.clientX)} onPointerLeave={() => mx.set(-9999)}
      className="fixed inset-x-0 bottom-0 z-0 flex h-[80vh] flex-col justify-between overflow-hidden px-6 pb-28 pt-8 text-[#111214] sm:pb-6"
      style={{ background: "var(--foot)" }}>
      <div className="flex flex-wrap items-start justify-between gap-4 text-sm font-medium">
        <p className="max-w-[28ch]">You made it to the bottom. Rare. Move your cursor across the letters.</p>
        <nav className="flex gap-5">
          <a href={`mailto:${EMAIL}`} className="underline-offset-4 hover:underline">Email</a>
          {["LinkedIn", "Instagram", "Medium"].map((l) => <a key={l} href="#" className="underline-offset-4 hover:underline">{l}</a>)}
        </nav>
      </div>
      <div aria-label="Elias E." className="font-display select-none whitespace-nowrap text-center text-[clamp(5rem,21vw,23rem)] font-bold leading-[0.78] tracking-[-0.05em]">
        {"Elias E.".split("").map((ch, i) => <Letter key={i} ch={ch} mx={mx} />)}
      </div>
      <div className="flex items-end justify-between text-sm font-medium">
        <div>
          <p>Your time: <span className="tabular-nums">{time}</span></p>
          <p className="opacity-60">I'm either working or asleep. Email works either way.</p>
        </div>
        <Glass as="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }} className="rounded-full px-5 py-3">
          Back to top ↑
        </Glass>
      </div>
    </footer>
  );
}

/* ───────────── Layout ───────────── */

export default function Layout({ children }) {
  const { pathname, hash } = useLocation();
  const [dark, setDark] = useState(() => {
    if (typeof window === "undefined") return false;
    try { const s = localStorage.getItem("theme"); if (s) return s === "dark"; } catch {}
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  });
  const toggle = () => setDark((d) => { try { localStorage.setItem("theme", d ? "light" : "dark"); } catch {} return !d; });

  // Expose the theme on <html> too, so anything rendered outside <Layout> (the headshot assistant)
  // gets the same CSS variables (--fg, --card, --glass…) instead of falling back to black text.
  useEffect(() => {
    const r = document.documentElement;
    r.classList.toggle("theme-dark", dark);
    r.classList.toggle("theme-light", !dark);
  }, [dark]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lenis, raf;
    try {
      lenis = new Lenis({ lerp: 0.09 });
      const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    } catch (e) { console.warn("Smooth scroll disabled:", e); }
    return () => { cancelAnimationFrame(raf); lenis?.destroy(); };
  }, []);

  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return undefined; }
    const id = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 80);
    return () => clearTimeout(id);
  }, [pathname, hash]);

  return (
    <div className={`theme-root ${dark ? "theme-dark" : "theme-light"} font-body min-h-screen bg-[var(--bg)] text-[var(--fg)] antialiased selection:bg-[var(--fg)] selection:text-[var(--bg)]`}>
      <style>{CSS}</style>

      {/* desktop nav */}
      <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
        <Glass as="nav" initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...spring, delay: 0.1 }}
          className="flex w-full max-w-3xl items-center justify-between rounded-full py-2 pl-5 pr-2 max-sm:w-auto max-sm:self-start max-sm:pr-5 max-sm:py-2.5 max-sm:mr-auto">
          <Link to="/" className="font-display text-base font-semibold tracking-tight">Elias E.</Link>
          <div className="hidden gap-6 text-sm text-[var(--muted)] sm:flex">
            {[["Work", "/work"], ["About", "/#about"], ["Process", "/#process"], ["Play", "/#play"]].map(([l, h]) => (
              <Link key={l} to={h} className="transition-colors hover:text-[var(--fg)]">{l}</Link>
            ))}
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <ThemeToggle dark={dark} onToggle={toggle} />
            <Link to="/contact" className="rounded-full bg-[var(--fg)] px-4 py-2 text-sm font-medium text-[var(--bg)] transition-transform hover:scale-[1.04] active:scale-95">Start a project</Link>
          </div>
        </Glass>
      </header>

      <Dock dark={dark} onToggle={toggle} />

      <div className="relative z-10 mb-[80vh] rounded-b-[2.5rem] bg-[var(--bg)]">{children}</div>
      <Footer />
    </div>
  );
}