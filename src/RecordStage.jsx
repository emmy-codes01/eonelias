// RecordStage.jsx — TEMPORARY recording mode. Shows only the mobile dock (+ theme toggle) on a clean stage.
// The dock stays mounted while you navigate, so the active pill slides smoothly between tabs
// and the light/dark toggle cross-fades the whole stage. Nothing else on the site renders.
//
// Turn it on/off with RECORD_MODE in App.jsx. Nothing is deleted, so restoring = set it to false.
// Needs two tiny exports in Layout.jsx:  `export const CSS`  and  `export function Dock`.
// Record in a phone-width viewport (the dock is mobile-only): a real phone, or DevTools device mode.

import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { CSS, Dock } from "./components/Layout";

const ORBS = true;        // colourful blobs behind the dock so the liquid glass has something to refract
const SHOW_LABEL = true;  // big faded page name in the middle, so each nav tap visibly "goes somewhere"

const readTheme = () => {
  try { const s = localStorage.getItem("theme"); if (s) return s === "dark"; } catch {}
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
};

export default function RecordStage() {
  const { pathname, hash } = useLocation();
  const [dark, setDark] = useState(readTheme);
  const toggle = () => setDark((d) => { try { localStorage.setItem("theme", d ? "light" : "dark"); } catch {} return !d; });

  useEffect(() => {
    const r = document.documentElement;
    r.classList.toggle("theme-dark", dark);
    r.classList.toggle("theme-light", !dark);
  }, [dark]);

  const raw = pathname === "/" ? (hash ? hash.slice(1) : "home") : pathname.split("/")[1];
  const label = raw.charAt(0).toUpperCase() + raw.slice(1);

  return (
    <div className={`theme-root ${dark ? "theme-dark" : "theme-light"} font-body fixed inset-0 overflow-hidden bg-[var(--bg)] text-[var(--fg)]`}>
      <style>{CSS}</style>

      {ORBS && (
        <div className="pointer-events-none absolute inset-0" style={{ opacity: "var(--orb)" }} aria-hidden="true">
          {[["#C4B5FD", "-left-16 top-[18%]", 90], ["#FDE047", "-right-10 top-[8%]", -70], ["#FDA4AF", "right-[10%] bottom-[22%]", 60], ["#BEF264", "left-[8%] bottom-[10%]", -50]].map(([c, pos, d], i) => (
            <motion.div key={i} className={`absolute h-72 w-72 rounded-full blur-3xl ${pos}`} style={{ background: c, willChange: "transform" }}
              animate={{ x: [0, d, 0], y: [0, -d / 2, 0] }} transition={{ duration: 14 + i * 3, repeat: Infinity, ease: "easeInOut" }} />
          ))}
        </div>
      )}

      {SHOW_LABEL && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <AnimatePresence mode="wait">
            <motion.p key={label} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-[clamp(3rem,18vw,7rem)] font-semibold tracking-[-0.04em] text-[var(--muted)]">
              {label}
            </motion.p>
          </AnimatePresence>
        </div>
      )}

      <Dock dark={dark} onToggle={toggle} />
    </div>
  );
}