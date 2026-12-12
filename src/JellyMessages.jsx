// JellyMessages.jsx — Jelly occasionally speaks up in a little speech bubble.
//  • First message ~9s after the loader finishes, then one every ~30–45s (never during the game,
//    while his menu is open, while you drag him, or when the tab isn't visible).
//  • Messages are route-aware, never repeat until all have been seen, and each tells the visitor what to do.
//  • Dismissing ("Not now" / ✕) three times silences him for the session. Acting on one slows him down.
// Edit MESSAGES to change what he says. `only` / `not` limit a message to certain routes.
// `hash` CTAs scroll to a <section id="…"> on the home page, so use them only with only: ["/"].

import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";

export const MESSAGES = [
  { id: "who", text: "Hi, I'm Jelly. I look after this site. Elias is a brand designer and strategist who helps founders look inevitable.",
    ctas: [{ label: "See his work", to: "/work" }], not: ["/work"] },
  { id: "game", text: "Bored? There's a little game at the bottom of this page and I'm the star. Zero pressure, high scores welcome.",
    ctas: [{ label: "Play now", hash: "play" }], only: ["/"] },
  { id: "ready", text: "Got a project brewing? Elias takes on a number of new partnerships each quarter.",
    ctas: [{ label: "Start a project", to: "/contact" }], not: ["/contact"] },
  { id: "inquiry", text: "Any questions or inquiries? Drop Elias a note. He replies before your next blink.",
    ctas: [{ label: "Send a message", to: "/contact" }], not: ["/contact"] },
  { id: "what", text: "Not sure what Elias actually does? Brand strategy, identity and creative direction, in that order.",
    ctas: [{ label: "How he helps", hash: "services" }], only: ["/"] },
  { id: "process", text: "Curious how it works? Four steps from fuzzy to unmistakable. Zero fluff.",
    ctas: [{ label: "See the process", hash: "process" }], only: ["/"] },
  { id: "workpage", text: "Like what you see? Elias can do this for your brand too.",
    ctas: [{ label: "Work with him", to: "/contact" }], only: ["/work"] },
  { id: "formhelp", text: "Tell Elias what you're building, pick what you need, then hit Open in email app. Nothing sends until you press send.",
    ctas: [], only: ["/contact"] },
];

const KEY = "jelly-msgs";
const read = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || { seen: [], closed: 0 }; } catch { return { seen: [], closed: 0 }; } };
const write = (s) => { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
const rand = (a, b) => a + Math.random() * (b - a);

/* ───────────── hook ───────────── */

export function useJellyMessages({ active, blocked, onShow }) {
  const { pathname } = useLocation();
  const [msg, setMsg] = useState(null);
  const [typing, setTyping] = useState(false);

  const st = useRef(read());
  const busy = useRef(false);
  const sched = useRef(null);
  const flow = useRef([]);
  const blockedRef = useRef(blocked);
  const pathRef = useRef(pathname);
  const showRef = useRef(onShow);
  blockedRef.current = blocked;
  pathRef.current = pathname;
  showRef.current = onShow;

  const clearFlow = () => { flow.current.forEach(clearTimeout); flow.current = []; };
  const later = (fn, ms) => { const id = setTimeout(fn, ms); flow.current.push(id); };
  const schedule = (ms) => { clearTimeout(sched.current); sched.current = setTimeout(attempt, ms); };

  const reset = (nextIn) => {
    clearFlow();
    busy.current = false;
    setMsg(null);
    setTyping(false);
    if (nextIn) schedule(nextIn);
  };

  function attempt() {
    if (st.current.closed >= 3) return;
    if (document.hidden || blockedRef.current || busy.current) return schedule(6000);
    const p = pathRef.current;
    const eligible = MESSAGES.filter((m) => (!m.only || m.only.includes(p)) && !(m.not || []).includes(p));
    if (!eligible.length) return schedule(20000);
    let pool = eligible.filter((m) => !st.current.seen.includes(m.id));
    if (!pool.length) { st.current.seen = []; pool = eligible; }
    const pick = pool[Math.floor(Math.random() * pool.length)];

    busy.current = true;
    setTyping(true);
    showRef.current?.(); // a little hop to get attention
    later(() => {
      setTyping(false);
      setMsg(pick);
      st.current.seen.push(pick.id);
      write(st.current);
      later(() => reset(rand(30000, 45000)), 14000); // fades away on its own if ignored
    }, 1100);
  }

  // start / stop with the assistant being active
  useEffect(() => {
    if (!active) return undefined;
    schedule(st.current.seen.length ? rand(18000, 28000) : 9000);
    return () => { clearTimeout(sched.current); reset(0); };
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  // get out of the way when he's busy (menu open, dragging) — try again later
  useEffect(() => { if (blocked && busy.current) reset(rand(15000, 25000)); }, [blocked]); // eslint-disable-line react-hooks/exhaustive-deps

  // a route change usually means the visitor acted on it
  useEffect(() => { if (busy.current) reset(rand(20000, 30000)); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const dismiss = (kind) => {
    if (kind === "act") return reset(rand(60000, 90000));
    st.current.closed += 1; // "close" or "later"
    write(st.current);
    reset(rand(40000, 60000));
  };

  return { msg, typing, dismiss };
}

/* ───────────── bubble ───────────── */

function Cta({ c, onAct }) {
  const { pathname } = useLocation();
  const cls = "inline-flex items-center gap-1.5 rounded-full bg-[var(--fg)] px-3 py-1.5 text-[12px] font-medium text-[var(--bg)] transition-transform hover:scale-105 active:scale-95";
  if (c.to) return <Link to={c.to} onClick={onAct} className={cls}>{c.label} <span aria-hidden="true">↗</span></Link>;
  const scroll = () => { onAct(); document.getElementById(c.hash)?.scrollIntoView({ behavior: "smooth" }); };
  return pathname === "/" ? (
    <button type="button" onClick={scroll} className={cls}>{c.label} <span aria-hidden="true">↓</span></button>
  ) : (
    <Link to={`/#${c.hash}`} onClick={onAct} className={cls}>{c.label} <span aria-hidden="true">↗</span></Link>
  );
}

export function JellyBubble({ msg, typing, above, right, onDismiss }) {
  const place = { ...(above ? { bottom: 72 } : { top: "calc(100% + 10px)" }), ...(right ? { right: 0 } : { left: 20 }) };
  const origin = `${right ? "85%" : "15%"} ${above ? "100%" : "0%"}`;
  const side = right ? "right-7" : "left-7";
  const dotA = `absolute h-3 w-3 rounded-full lg ${above ? "-bottom-[18px]" : "-top-[18px]"} ${side}`;
  const dotB = `absolute h-2 w-2 rounded-full lg ${above ? "-bottom-[30px]" : "-top-[30px]"} ${right ? "right-[1.15rem]" : "left-[1.15rem]"}`;
  const enter = { opacity: 0, scale: 0.6, y: above ? 10 : -10 };

  return (
    <AnimatePresence mode="wait">
      {(typing || msg) && (
        <motion.div
          key={msg ? msg.id : "typing"}
          role="status"
          aria-live="polite"
          initial={enter}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: above ? 6 : -6, transition: { duration: 0.15 } }}
          transition={{ type: "spring", stiffness: 420, damping: 22 }}
          style={{ ...place, transformOrigin: origin }}
          className={`lg absolute z-10 rounded-[1.25rem] text-[var(--fg)] ${msg ? "w-[15rem] max-w-[calc(100vw-2.5rem)] p-3.5" : "px-3.5 py-2.5"}`}
        >
          <span aria-hidden="true" className={dotA} />
          <span aria-hidden="true" className={dotB} />
          {msg ? (
            <>
              <div className="mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold">
                  <span className="h-2 w-2 rounded-full bg-gradient-to-b from-yellow-300 to-orange-400" />Jelly
                </span>
                <button type="button" aria-label="Dismiss message" onClick={() => onDismiss("close")}
                  className="grid h-5 w-5 place-items-center rounded-full text-[10px] text-[var(--muted)] transition-colors hover:bg-[var(--line)]">✕</button>
              </div>
              <p className="text-[12.5px] leading-snug">{msg.text}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {msg.ctas.map((c) => <Cta key={c.label} c={c} onAct={() => onDismiss("act")} />)}
                <button type="button" onClick={() => onDismiss("later")} className="rounded-full px-2 py-1.5 text-[12px] text-[var(--muted)] transition-colors hover:text-[var(--fg)]">Not now</button>
              </div>
            </>
          ) : (
            <span className="flex items-center gap-1" aria-label="Jelly is typing">
              {[0, 1, 2].map((i) => (
                <motion.span key={i} className="h-1.5 w-1.5 rounded-full bg-[var(--muted)]" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.12 }} />
              ))}
            </span>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}