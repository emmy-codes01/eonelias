// projects.js — single source of truth for your work. Used by the Home preview and the /work page.
// Add a cover image per project: import it, then set `cover`.
// Path is relative to this file (same style as the other image imports in your project).
import cashzenCover from "./assets/images/cashzen-cover.png";

export const PROJECTS = [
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