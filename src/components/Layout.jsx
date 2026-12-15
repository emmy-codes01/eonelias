// Layout.jsx — shared shell: theme, plain-glass surfaces, flat top bar, mobile glass dock, reveal footer.
// Install:  npm i motion lenis react-router-dom   (Tailwind v3/v4 required)

import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import Lenis from "lenis";

export const spring = { type: "spring", stiffness: 260, damping: 26 };
export const EMAIL = "eonvx3@gmail.com"; // ← your real address
export const haptic = (p = 10) => { try { navigator.vibrate?.(p); } catch {} };

const MLink = motion.create(Link);

/* ───────────── theme + glass CSS ───────────── */

export const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@100..900&display=swap');
.font-display{font-family:'Archivo',system-ui,sans-serif}
.font-body{font-family:'Archivo',system-ui,sans-serif}
.theme-light{--bg:#F6F6F3;--fg:#111214;--muted:rgba(17,18,20,.6);--line:rgba(17,18,20,.1);--card:#fff;--foot:#111214;--orb:.5;
  --glass:rgba(255,255,255,.62);--glassline:rgba(255,255,255,.75);--tint:rgba(17,18,20,.06);--shadow:rgba(20,20,40,.2)}
.theme-dark{--bg:#0C0D0F;--fg:#F2F2EE;--muted:rgba(242,242,238,.58);--line:rgba(242,242,238,.12);--card:#15161A;--foot:#F2F2EE;--orb:.35;
  --glass:rgba(30,31,36,.58);--glassline:rgba(255,255,255,.1);--tint:rgba(255,255,255,.07);--shadow:rgba(0,0,0,.55)}
.theme-root,.theme-root *{transition:background-color .5s ease,border-color .5s ease,color .5s ease}
html.lenis,html.lenis body{height:auto}.lenis.lenis-smooth{scroll-behavior:auto!important}.lenis.lenis-stopped{overflow:hidden}

/* Glass: a frosted, softly tinted pane. Heavy blur so nothing shows through clearly. No gloss, no highlights, no colour hues. */
.lg{isolation:isolate;background:var(--glass);
  -webkit-backdrop-filter:blur(26px) saturate(165%);backdrop-filter:blur(26px) saturate(165%);
  border:1px solid var(--glassline);
  box-shadow:0 12px 32px -14px var(--shadow)}
`;

/* ───────────── primitives ───────────── */

export function Glass({ as = "div", className = "", children, ...rest }) {
  const M = motion[as];
  return <M className={`lg ${className}`} {...rest}>{children}</M>;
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
        className="grid h-7 w-7 place-items-center rounded-full bg-[var(--fg)] text-[var(--bg)]">
        {dark ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" /></svg>
        ) : (
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
        )}
      </motion.span>
    </Glass>
  );
}

/* ───────────── mobile dock (glass) ───────────── */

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

export function Dock({ dark, onToggle }) {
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
                {on && <motion.span layoutId="dock-pill" transition={{ type: "spring", stiffness: 380, damping: 28 }} className="absolute inset-0 rounded-full bg-[var(--fg)]" />}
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

/* ───────────── footer (reveal, monochrome) ───────────── */

function Letter({ ch, mx }) {
  const ref = useRef(null);
  const prox = useTransform(mx, (v) => {
    const el = ref.current;
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    return Math.max(0, 1 - Math.abs(v - (r.left + r.width / 2)) / 240);
  });
  const fontWeight = useSpring(useTransform(prox, (p) => 450 + p * 400), { stiffness: 200, damping: 22 });
  return <motion.span ref={ref} style={{ fontWeight }} className="inline-block">{ch === " " ? "\u00A0" : ch}</motion.span>;
}

function Footer({ email }) {
  const mx = useMotionValue(-9999);
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);
  const link = "underline-offset-4 transition-opacity hover:underline";
  return (
    <footer onPointerMove={(e) => mx.set(e.clientX)} onPointerLeave={() => mx.set(-9999)}
      className="fixed inset-x-0 bottom-0 z-0 flex h-[80vh] flex-col justify-between overflow-hidden px-6 pb-28 pt-10 text-sm sm:pb-8"
      style={{ background: "var(--foot)", color: "var(--bg)" }}>
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-start justify-between gap-6">
        <div>
          <p className="font-medium">Elias E.</p>
          <p className="mt-1 opacity-60">Brand design &amp; strategy for founders.</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 font-medium">
          <a href={`mailto:${email}`} className={link}>Email</a>
          {["LinkedIn", "Instagram", "Medium"].map((l) => <a key={l} href="#" className={link}>{l}</a>)}
        </nav>
      </div>

      <div aria-label="Elias E." className="font-display mx-auto w-full max-w-[110rem] select-none whitespace-nowrap text-center text-[clamp(3rem,17vw,21rem)] leading-[0.8] tracking-[-0.05em]">
        {"Elias E.".split("").map((ch, i) => <Letter key={i} ch={ch} mx={mx} />)}
      </div>

      <div className="mx-auto flex w-full max-w-6xl items-end justify-between gap-4">
        <div className="opacity-60">
          <p>© {new Date().getFullYear()} Elias E.</p>
          <p>Local time {time}</p>
        </div>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="rounded-full border border-current/30 px-5 py-2.5 font-medium transition-opacity hover:opacity-70">
          Back to top ↑
        </button>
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
  // gets the same CSS variables (--fg, --card, --glass…).
  useEffect(() => {
    const r = document.documentElement;
    r.classList.toggle("theme-dark", dark);
    r.classList.toggle("theme-light", !dark);
  }, [dark]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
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

  const nav = "transition-colors hover:text-[var(--fg)]";
  return (
    <div className={`theme-root ${dark ? "theme-dark" : "theme-light"} font-body min-h-screen bg-[var(--bg)] text-[var(--fg)] antialiased selection:bg-[var(--fg)] selection:text-[var(--bg)]`}>
      <style>{CSS}</style>

      {/* top bar: flat, hairline, softly blurred */}
      <motion.header initial={{ y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="fixed inset-x-0 top-0 z-50 border-b border-[var(--line)]"
        style={{ background: "color-mix(in srgb, var(--bg) 80%, transparent)", WebkitBackdropFilter: "blur(18px) saturate(150%)", backdropFilter: "blur(18px) saturate(150%)" }}>
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link to="/" className="flex items-baseline gap-3">
            <span className="font-display text-base font-semibold tracking-tight">Elias E.</span>
            <span className="hidden text-xs text-[var(--muted)] md:inline">Brand design &amp; strategy</span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-[var(--muted)] sm:flex">
            <Link to="/work" className={nav}>Work</Link>
            <Link to="/#services" className={nav}>Services</Link>
            <Link to="/#about" className={nav}>About</Link>
            <Link to="/#play" className={nav}>Play</Link>
            <Link to="/contact" className={nav}>Contact</Link>
          </nav>
          <div className="hidden items-center gap-3 sm:flex">
            <ThemeToggle dark={dark} onToggle={toggle} />
            <Link to="/contact" className="rounded-full bg-[var(--fg)] px-4 py-2 text-sm font-medium text-[var(--bg)] transition-transform hover:scale-[1.03] active:scale-95">Start a project</Link>
          </div>
        </div>
      </motion.header>

      <Dock dark={dark} onToggle={toggle} />

      <div className="relative z-10 mb-[80vh] rounded-b-[2rem] bg-[var(--bg)]">{children}</div>
      <Footer email={EMAIL} />
    </div>
  );
}