// Contact.jsx — route "/contact"
// Submitting opens the visitor's email app with a pre-filled, addressed draft. Nothing is sent automatically.
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import Layout, { Glass, EMAIL, haptic, spring } from "./Layout";

const NEEDS = ["Brand strategy", "Visual identity", "Creative direction", "Founder-led brand", "Not sure yet"];
const TIMELINES = ["", "As soon as possible", "Within 1 to 3 months", "3 to 6 months", "Flexible"];
const BUDGETS = ["", "Under $5k", "$5k to $10k", "$10k to $25k", "$25k+", "Not sure yet"];

const field = "w-full rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-3.5 text-base outline-none transition-shadow placeholder:text-[var(--muted)] focus:ring-2 focus:ring-[var(--fg)]";

function Label({ id, children, required }) {
  return <label htmlFor={id} className="mb-2 block text-sm font-medium">{children}{required && <span aria-hidden="true"> *</span>}</label>;
}

export default function Contact() {
  const [f, setF] = useState({ name: "", company: "", website: "", building: "", needs: [], timeline: "", budget: "" });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const toggleNeed = (n) => { haptic(6); setF((p) => ({ ...p, needs: p.needs.includes(n) ? p.needs.filter((x) => x !== n) : [...p.needs, n] })); };

  const mail = useMemo(() => {
    const subject = `Project enquiry${f.name ? ` from ${f.name}` : ""}${f.company ? ` at ${f.company}` : ""}`;
    const body = [
      `Name: ${f.name}`, f.company ? `Company: ${f.company}` : null, f.website ? `Website: ${f.website}` : null, "",
      "What I'm building:", f.building, "",
      `What I need: ${f.needs.join(", ")}`, f.timeline ? `Timeline: ${f.timeline}` : null, f.budget ? `Budget range: ${f.budget}` : null,
    ].filter((l) => l !== null).join("\n");
    return { subject, body, href: `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` };
  }, [f]);

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = "Add your name so I know who to reply to.";
    if (!f.building.trim()) er.building = "Tell me a little about what you're building.";
    if (!f.needs.length) er.needs = "Pick at least one thing you need help with.";
    setErrors(er);
    if (Object.keys(er).length) { haptic([30, 40, 30]); document.getElementById(Object.keys(er)[0])?.focus?.(); return; }
    haptic(15);
    window.location.href = mail.href;
  };

  return (
    <Layout>
      <section className="mx-auto grid max-w-5xl gap-14 px-6 pb-32 pt-36 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4 text-[var(--muted)]">Let's build something</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
            className="font-display text-5xl font-semibold leading-[0.98] tracking-[-0.03em] sm:text-7xl">Work with me.</motion.h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-[var(--muted)]">
            Tell me a bit about what you're building. Submitting this opens your email app with everything filled in and addressed to me. Nothing sends automatically, you're always in control before it goes out.
          </p>

          <form onSubmit={submit} noValidate className="mt-10 space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <Label id="name" required>Name</Label>
                <input id="name" value={f.name} onChange={set("name")} autoComplete="name" aria-invalid={!!errors.name} className={field} />
                {errors.name && <p role="alert" className="mt-2 text-sm text-rose-500">{errors.name}</p>}
              </div>
              <div><Label id="company">Company</Label><input id="company" value={f.company} onChange={set("company")} autoComplete="organization" className={field} /></div>
            </div>
            <div><Label id="website">Website</Label><input id="website" value={f.website} onChange={set("website")} inputMode="url" placeholder="https://" className={field} /></div>
            <div>
              <Label id="building" required>What are you building?</Label>
              <textarea id="building" rows={5} value={f.building} onChange={set("building")} aria-invalid={!!errors.building} className={`${field} resize-y`} />
              {errors.building && <p role="alert" className="mt-2 text-sm text-rose-500">{errors.building}</p>}
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">What do you need? <span aria-hidden="true">*</span></legend>
              <div id="needs" tabIndex={-1} className="flex flex-wrap gap-2">
                {NEEDS.map((n) => {
                  const on = f.needs.includes(n);
                  return (
                    <motion.button type="button" key={n} onClick={() => toggleNeed(n)} aria-pressed={on} whileTap={{ scale: 0.94 }} transition={spring}
                      className={`rounded-full border px-4 py-2.5 text-sm font-medium transition-colors ${on ? "border-[var(--fg)] bg-[var(--fg)] text-[var(--bg)]" : "border-[var(--line)] bg-[var(--card)]"}`}>
                      {n}
                    </motion.button>
                  );
                })}
              </div>
              {errors.needs && <p role="alert" className="mt-2 text-sm text-rose-500">{errors.needs}</p>}
            </fieldset>
            <div className="grid gap-6 sm:grid-cols-2">
              <div><Label id="timeline">Timeline</Label>
                <select id="timeline" value={f.timeline} onChange={set("timeline")} className={field}>{TIMELINES.map((t) => <option key={t} value={t}>{t || "Select a timeline"}</option>)}</select></div>
              <div><Label id="budget">Budget range</Label>
                <select id="budget" value={f.budget} onChange={set("budget")} className={field}>{BUDGETS.map((t) => <option key={t} value={t}>{t || "Select a range"}</option>)}</select></div>
            </div>
            <motion.button type="submit" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
              className="inline-flex items-center gap-3 rounded-full bg-[var(--fg)] py-4 pl-7 pr-5 text-base font-medium text-[var(--bg)]">
              Open in email app <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--bg)] text-[var(--fg)]">↗</span>
            </motion.button>
          </form>
        </div>

        {/* live draft preview */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <Glass className="rounded-[2rem] p-6">
            <p className="text-sm font-medium text-[var(--muted)]">Your email draft</p>
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="text-[var(--muted)]">To</dt><dd className="font-medium">{EMAIL}</dd></div>
              <div><dt className="text-[var(--muted)]">Subject</dt><dd className="font-medium">{mail.subject}</dd></div>
              <div className="border-t border-[var(--line)] pt-3"><dd className="whitespace-pre-wrap leading-relaxed">{mail.body.trim() || "Start typing and your message builds here."}</dd></div>
            </dl>
          </Glass>
          <p className="mt-4 px-2 text-sm text-[var(--muted)]">Prefer to skip the form? Write to me directly <a className="underline underline-offset-4" href={`mailto:${EMAIL}`}>{EMAIL}</a>. I reply almost before your next blink.</p>
        </aside>
      </section>
    </Layout>
  );
}