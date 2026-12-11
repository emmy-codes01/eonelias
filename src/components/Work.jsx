// Work.jsx — route "/work"
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import Layout, { Glass, spring, haptic } from "./Layout";

// Cover images: src/assets/images/<brand>-cover.png (path is relative to this file)
import cashzenCover from "../assets/images/cashzen-cover.png";

// PLACEHOLDER projects — replace with your real case studies.
const PROJECTS = [
  { id: "p1", cover: cashzenCover, name: "Cashzen", tag: "Identity", year: "2026", color: "#C4B5FD", ink: "#2E1F6B", blurb: "Complete identity for a seed-stage fintech.",
    challenge: "A crowded category and a product nobody could explain in one sentence.", did: "Repositioned around a single promise, then designed the name, mark, type and motion system.", result: "A brand the team could pitch in ten seconds and a system they extend without me." },
  { id: "p2", name: "Project Two", tag: "Strategy", year: "2026", color: "#FDE047", ink: "#5A4700", blurb: "Positioning and narrative ahead of a Series A.",
    challenge: "Great traction, a story that undersold it.", did: "Rebuilt the narrative, messaging hierarchy and founder pitch language.", result: "A story investors repeated back to the team in follow-up meetings." },
  { id: "p3", name: "Project Three", tag: "Launch", year: "2025", color: "#BEF264", ink: "#2B4A00", blurb: "Brand and campaign for a product launch.",
    challenge: "Six weeks, no brand, a fixed launch date.", did: "Led creative direction across identity, site and launch assets with the founding team.", result: "Launched on time with a brand that looked years older than the company." },
  { id: "p4", name: "Project Four", tag: "Identity", year: "2025", color: "#FDA4AF", ink: "#6B1A2A", blurb: "Rebrand for a founder-led consumer company.",
    challenge: "Outgrew a logo that had been a placeholder for three years.", did: "Kept the equity, rebuilt everything around it, and wrote the guidelines.", result: "A calmer, more confident brand across product, packaging and social." },
  { id: "p5", name: "Project Five", tag: "Strategy", year: "2025", color: "#7DD3FC", ink: "#0C4A6E", blurb: "Naming and positioning for a B2B platform.",
    challenge: "Four competing names inside the team and no shared reason for any of them.", did: "Ran a naming sprint tied to positioning, then tested shortlists with real buyers.", result: "One name, one reason, and a team that finally stopped debating it." },
  { id: "p6", name: "Project Six", tag: "Launch", year: "2024", color: "#FDBA74", ink: "#7C2D12", blurb: "Founder-led brand and content system.",
    challenge: "A brilliant founder whose public presence didn't match the product.", did: "Defined voice, visual language and a repeatable content format.", result: "A consistent presence the founder can maintain in an hour a week." },
];
const TAGS = ["All", "Identity", "Strategy", "Launch"];

export default function Work() {
  const [tag, setTag] = useState("All");
  const [open, setOpen] = useState(null);
  const list = PROJECTS.filter((p) => tag === "All" || p.tag === tag);
  const sel = PROJECTS.find((p) => p.id === open);

  useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  return (
    <Layout>
      <section className="mx-auto max-w-5xl px-6 pb-32 pt-36">
        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
          className="font-display max-w-2xl text-5xl font-semibold leading-[0.98] tracking-[-0.03em] sm:text-7xl">Selected work.</motion.h1>
        <p className="mt-5 max-w-md text-lg text-[var(--muted)]">Brands built with founders who wanted more than a logo. Tap a project to see the thinking behind it.</p>

        <div className="mt-10 flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
          {TAGS.map((t) => (
            <button key={t} role="tab" aria-selected={tag === t} onClick={() => { haptic(6); setTag(t); }} className="relative rounded-full px-5 py-2 text-sm font-medium">
              {tag === t && <motion.span layoutId="work-tab" transition={spring} className="absolute inset-0 rounded-full bg-[var(--fg)]" />}
              <span className={`relative ${tag === t ? "text-[var(--bg)]" : "text-[var(--muted)]"}`}>{t}</span>
            </button>
          ))}
        </div>

        <motion.div layout className="mt-10 grid gap-6 sm:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {list.map((p) => (
              <motion.button key={p.id} layout layoutId={p.id} onClick={() => { haptic(8); setOpen(p.id); }}
                initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }} transition={spring}
                whileHover={{ y: -6 }} whileTap={{ scale: 0.98 }}
                className="group relative flex h-80 flex-col justify-between overflow-hidden rounded-[2rem] p-7 text-left" style={{ background: p.color, color: p.ink }}>
                {p.cover && <img src={p.cover} alt={`${p.name} cover`} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />}
                {p.cover && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />}
                <div className="relative flex items-center justify-between text-sm font-medium">
                  <span className="rounded-full bg-white/60 px-3 py-1 text-[#111214]">{p.tag}</span>
                  <span className={p.cover ? "rounded-full bg-white/60 px-3 py-1 text-[#111214]" : "opacity-70"}>{p.year}</span>
                </div>
                <motion.span aria-hidden="true" className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/30 blur-2xl" whileHover={{ scale: 1.4 }} />
                <div className={p.cover ? "relative pr-16 text-white" : "relative"}>
                  <h3 className="font-display text-3xl font-semibold tracking-tight">{p.name}</h3>
                  <p className={`mt-1.5 max-w-[28ch] ${p.cover ? "text-white/80" : "opacity-75"}`}>{p.blurb}</p>
                </div>
                <span className="absolute bottom-6 right-6 grid h-11 w-11 place-items-center rounded-full bg-white/60 transition-transform group-hover:rotate-45">↗</span>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>

        <div className="mt-20 text-center">
          <p className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Want your name on this page?</p>
          <Link to="/contact" className="mt-6 inline-flex rounded-full bg-[var(--fg)] px-8 py-4 font-medium text-[var(--bg)]">Work with me</Link>
        </div>
      </section>

      {createPortal(<AnimatePresence>
        {sel && (
          <motion.div className="fixed inset-0 z-[60] grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setOpen(null)} />
            <motion.div layoutId={sel.id} role="dialog" aria-modal="true" aria-label={sel.name} transition={spring}
              className="relative max-h-[88vh] w-full max-w-2xl overflow-auto rounded-[2rem] p-8 sm:p-10" style={{ background: sel.color, color: sel.ink }}>
              <button onClick={() => setOpen(null)} aria-label="Close" className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full bg-white/60 text-lg">✕</button>
              <span className="rounded-full bg-white/50 px-3 py-1 text-sm font-medium">{sel.tag} · {sel.year}</span>
              <h2 className="font-display mt-5 text-4xl font-semibold tracking-tight">{sel.name}</h2>
              {sel.cover && <img src={sel.cover} alt={`${sel.name} cover`} className="mt-6 aspect-[16/10] w-full rounded-2xl object-cover" />}
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mt-8 space-y-6">
                {[["The challenge", sel.challenge], ["What I did", sel.did], ["The result", sel.result]].map(([h, t]) => (
                  <div key={h}><h3 className="text-sm font-semibold opacity-70">{h}</h3><p className="mt-1 text-lg leading-snug">{t}</p></div>
                ))}
                <Link to="/contact" className="inline-flex rounded-full bg-[#111214] px-6 py-3 text-sm font-medium text-white">Start something similar</Link>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>, document.querySelector(".theme-root") || document.body)}
    </Layout>
  );
}