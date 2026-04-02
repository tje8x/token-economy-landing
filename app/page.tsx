"use client";

import { useState, useEffect, useRef } from "react";
import { Logo } from "@/components/logo";
import { ProviderMarquee } from "@/components/providers";

/*
 * Cream palette (90s computer plastic):
 *   Page bg:     #EDE8DB  (warm cream)
 *   Card bg:     #E3DDCE  (darker cream)
 *   Border:      #C4BBA8  (warm taupe)
 *   Heading:     #2C2C2C  (charcoal)
 *   Body text:   #5A5647  (warm dark gray)
 *   Muted text:  #8E8A7E  (warm mid-gray)
 *   Dim text:    #B0AA9C  (light warm gray)
 */

/* ─── Demo Data ─── */
const DEMO_SEQUENCES = [
  {
    query: "How much am I spending on AI?",
    response: [
      { type: "header", text: "Monthly AI Spend — March 2026" },
      { type: "divider" },
      { type: "row", label: "OpenAI (GPT-4.1)", value: "$2,847.00", bar: 62 },
      { type: "row", label: "Anthropic (Claude)", value: "$1,203.00", bar: 26 },
      { type: "row", label: "AWS Bedrock", value: "$384.50", bar: 8 },
      { type: "row", label: "Pinecone (vectors)", value: "$156.00", bar: 4 },
      { type: "divider" },
      { type: "total", label: "Total", value: "$4,590.50" },
      { type: "insight", text: "↗ 23% vs. last month. GPT-4.1 usage doubled since March 12." },
      { type: "recommendation", text: "💡 48% of GPT-4.1 calls are classification tasks — switching to Haiku would save ~$1,180/mo." },
    ],
  },
  {
    query: "Compare my inference costs to last quarter",
    response: [
      { type: "header", text: "Inference Cost Comparison — Q1 vs Q4" },
      { type: "divider" },
      { type: "row", label: "Q4 2025", value: "$11,240", bar: 80 },
      { type: "row", label: "Q1 2026", value: "$13,770", bar: 98 },
      { type: "spacer" },
      { type: "total", label: "Change", value: "+$2,530 (+22.5%)" },
      { type: "divider" },
      { type: "detail", text: "   Volume: +41% more requests" },
      { type: "detail", text: "   Unit cost: −12% (model mix improved)" },
      { type: "detail", text: "   Net: volume growth outpacing optimization" },
      { type: "spacer" },
      { type: "recommendation", text: "💡 Cost-per-request: $0.018 → $0.012. Scaling efficiently — watch the Vercel edge spend." },
    ],
  },
  {
    query: "What can I optimize?",
    response: [
      { type: "header", text: "Optimization Opportunities" },
      { type: "divider" },
      { type: "recommendation", text: "1. Switch GPT-4o → Haiku for classification tasks → save $180/mo" },
      { type: "detail", text: "   1,240 calls/day are simple label tasks. Haiku handles these at 95% accuracy." },
      { type: "spacer" },
      { type: "recommendation", text: "2. Batch Pinecone upserts → save $42/mo" },
      { type: "detail", text: "   Currently sending single-record upserts. Batching to 100 reduces API calls 98%." },
      { type: "spacer" },
      { type: "recommendation", text: "3. Cache Tavily search results (TTL: 1hr) → save $67/mo" },
      { type: "detail", text: "   38% of queries are repeated within 60 minutes." },
      { type: "divider" },
      { type: "total", label: "Potential savings", value: "$289/mo" },
      { type: "insight", text: "Combined: ~6.3% reduction in total spend. No code changes needed for #2 and #3." },
    ],
  },
  {
    query: "Show me this month's P&L",
    response: [
      { type: "header", text: "P&L Summary — March 2026" },
      { type: "divider" },
      { type: "row", label: "Revenue", value: "$48,200", bar: 100 },
      { type: "row", label: "AI / Inference", value: "-$4,590", bar: 38 },
      { type: "row", label: "Cloud / Infra", value: "-$2,180", bar: 18 },
      { type: "row", label: "SaaS / APIs", value: "-$1,340", bar: 11 },
      { type: "row", label: "Payroll & Ops", value: "-$22,400", bar: 93 },
      { type: "divider" },
      { type: "total", label: "Net margin", value: "$17,690 (36.7%)" },
      { type: "spacer" },
      { type: "insight", text: "Token spend (AI + cloud + APIs) is 16.8% of revenue — down from 19.2% last month." },
      { type: "recommendation", text: "💡 On track to hit Q2 target of <15%. The optimization from last week saved $1.1K." },
    ],
  },
  {
    query: "Show me cost anomalies this week",
    response: [
      { type: "header", text: "Cost Anomalies — Last 7 Days" },
      { type: "divider" },
      { type: "alert", text: "🔴 Vercel — $312 spike on Mar 28 (3.4× normal)" },
      { type: "detail", text: "   Edge function invocations: 2.1M (avg: 620K)" },
      { type: "detail", text: "   Source: /api/embed endpoint, runaway retry loop" },
      { type: "spacer" },
      { type: "alert", text: "🟡 SendGrid — $87 above forecast" },
      { type: "detail", text: "   Transactional emails up 40% — likely the onboarding campaign" },
      { type: "divider" },
      { type: "insight", text: "The Vercel spike alone is worth $1,200/mo if left unchecked." },
      { type: "recommendation", text: "💡 Fix: add retry budget to /api/embed. Draft PR?" },
    ],
  },
];

/* ─── Animated Demo (stays dark — it's a terminal) ─── */
function AnimatedDemo() {
  const [seqIndex, setSeqIndex] = useState(0);
  const [phase, setPhase] = useState<"typing" | "responding" | "done">("typing");
  const [typedChars, setTypedChars] = useState(0);
  const [visibleRows, setVisibleRows] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const seq = DEMO_SEQUENCES[seqIndex];
  const typedQuery = seq.query.slice(0, typedChars);

  useEffect(() => {
    setPhase("typing");
    setTypedChars(0);
    setVisibleRows(0);
  }, [seqIndex]);

  useEffect(() => {
    if (phase === "typing") {
      if (typedChars < seq.query.length) {
        timerRef.current = setTimeout(() => setTypedChars((c) => c + 1), 45);
      } else {
        timerRef.current = setTimeout(() => setPhase("responding"), 500);
      }
    } else if (phase === "responding") {
      if (visibleRows < seq.response.length) {
        timerRef.current = setTimeout(() => setVisibleRows((r) => r + 1), 120);
      } else {
        timerRef.current = setTimeout(() => setPhase("done"), 3000);
      }
    } else if (phase === "done") {
      timerRef.current = setTimeout(() => {
        setSeqIndex((i) => (i + 1) % DEMO_SEQUENCES.length);
      }, 500);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [phase, typedChars, visibleRows, seq]);

  function renderRow(row: (typeof seq.response)[number], i: number) {
    const baseClass = "animate-[fadeInUp_0.3s_ease_both]";
    switch (row.type) {
      case "header":
        return <div key={i} className={`text-xs sm:text-sm font-semibold text-white ${baseClass}`}>{row.text}</div>;
      case "divider":
        return <div key={i} className={`border-t border-white/10 my-1.5 ${baseClass}`} />;
      case "spacer":
        return <div key={i} className="h-1.5" />;
      case "row":
        return (
          <div key={i} className={`flex items-center gap-2 text-[11px] ${baseClass}`}>
            <span className="text-slate-400 w-28 sm:w-36 shrink-0 truncate">{row.label}</span>
            <div className="flex-1 h-1.5 bg-white/5 overflow-hidden">
              <div className="h-full transition-all duration-500 ease-out" style={{ width: `${row.bar}%`, background: "linear-gradient(90deg, #E8731A, #0891b2)" }} />
            </div>
            <span className="text-white font-mono text-[11px] w-16 sm:w-20 text-right shrink-0">{row.value}</span>
          </div>
        );
      case "total":
        return (
          <div key={i} className={`flex justify-between text-xs sm:text-sm font-semibold text-white ${baseClass}`}>
            <span>{row.label}</span>
            <span className="font-mono">{row.value}</span>
          </div>
        );
      case "alert":
        return <div key={i} className={`text-[11px] text-white ${baseClass}`}>{row.text}</div>;
      case "detail":
        return <div key={i} className={`text-[11px] text-slate-500 ${baseClass}`}>{row.text}</div>;
      case "insight":
        return <div key={i} className={`text-[11px] mt-1 ${baseClass}`} style={{ color: "#f39c12" }}>{row.text}</div>;
      case "recommendation":
        return (
          <div key={i} className={`text-[11px] mt-1 px-2.5 py-1.5 bg-white/5 border border-white/10 ${baseClass}`} style={{ color: "#06d6d6" }}>
            {row.text}
          </div>
        );
      default:
        return null;
    }
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <div className="overflow-hidden shadow-xl rounded-lg" style={{ background: "var(--terminal-bg)", border: "1px solid var(--terminal-border)" }}>
        {/* Window chrome */}
        <div className="flex items-center gap-1.5 px-3 py-2.5" style={{ background: "var(--terminal-card)", borderBottom: "1px solid var(--terminal-border)" }}>
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#f38ba8", opacity: 0.6 }} />
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#f9e2af", opacity: 0.6 }} />
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#a6e3a1", opacity: 0.6 }} />
          <span className="ml-2 text-[9px] font-mono text-slate-600">anvx</span>
        </div>

        <div className="p-3 sm:p-5 space-y-3 h-[320px] sm:h-[360px] overflow-y-auto overflow-x-hidden">
          <div className="flex items-start gap-2">
            <span className="text-xs sm:text-sm font-mono shrink-0" style={{ color: "#06d6d6" }}>$</span>
            <span className="text-xs sm:text-sm font-mono text-white break-all">
              {typedQuery}
              {phase === "typing" && (
                <span className="demo-cursor inline-block w-[6px] h-[13px] ml-px align-middle" style={{ background: "#06d6d6" }} />
              )}
            </span>
          </div>
          {visibleRows > 0 && (
            <div className="space-y-1 pt-2 border-t border-white/5">
              {seq.response.slice(0, visibleRows).map((row, i) => renderRow(row, i))}
            </div>
          )}
        </div>
      </div>

      {/* Dots */}
      <div className="flex justify-center gap-2 mt-4">
        {DEMO_SEQUENCES.map((_, i) => (
          <button key={i} onClick={() => setSeqIndex(i)} className="w-2 h-2 rounded-full transition-all duration-200"
            style={{ backgroundColor: i === seqIndex ? "#E8731A" : "#C4BBA8" }} />
        ))}
      </div>
    </div>
  );
}

/* ─── Clipboard Icon ─── */
function ClipboardIcon({ copied }: { copied: boolean }) {
  if (copied) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#06d6d6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="0" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  function handleCopy() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button onClick={handleCopy} className="shrink-0 text-slate-500 hover:text-white transition-colors p-1" title="Copy to clipboard">
      <ClipboardIcon copied={copied} />
    </button>
  );
}

/* ─── Waitlist Modal (terminal style — stays dark) ─── */
function WaitlistModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [feature, setFeature] = useState("");
  const [otherDetail, setOtherDetail] = useState("");
  const [pain, setPain] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const modalRef = useRef<HTMLDivElement>(null);

  // ESC key to close
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Lock body scroll while modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  // Focus trap
  useEffect(() => {
    const modal = modalRef.current;
    if (!modal) return;
    const focusable = modal.querySelectorAll<HTMLElement>(
      'input, select, button, textarea, a[href], [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    first.focus();

    function handleTab(e: KeyboardEvent) {
      if (e.key !== "Tab") return;
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", handleTab);
    return () => document.removeEventListener("keydown", handleTab);
  }, [submitted]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      email,
      pain_point: pain,
      name,
      feature: feature === "other" ? `other: ${otherDetail}` : feature,
      other_detail: feature === "other" ? otherDetail : undefined,
    };
    console.log("submit clicked, payload:", payload);
    setError("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      console.log("response status:", res.status, "body:", data);
      if (res.ok) {
        setSubmitted(true);
        setTimeout(() => onClose(), 2500);
      } else {
        setError(data.error || "Something went wrong.");
      }
    } catch (err) {
      console.error("fetch failed:", err);
      setError("Network error — please try again.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 z-0 bg-black/50 backdrop-blur-sm cursor-pointer" onClick={onClose} />
      <div ref={modalRef} className="relative z-20 w-full max-w-lg shadow-2xl rounded-lg max-h-[90vh] overflow-y-auto" style={{ background: "var(--terminal-card)", border: "1px solid var(--terminal-border)" }}>
        {/* Terminal title bar */}
        <div className="flex items-center gap-1.5 px-4 py-3" style={{ background: "var(--terminal-bg)", borderBottom: "1px solid var(--terminal-border)" }}>
          <div className="w-3 h-3 rounded-full cursor-pointer" style={{ background: "#f38ba8", opacity: 0.7 }} onClick={onClose} />
          <div className="w-3 h-3 rounded-full" style={{ background: "#f9e2af", opacity: 0.7 }} />
          <div className="w-3 h-3 rounded-full" style={{ background: "#a6e3a1", opacity: 0.7 }} />
          <span className="ml-3 text-xs font-mono text-slate-600">anvx --join-waitlist</span>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="py-6">
              <p className="text-sm font-mono" style={{ color: "#06d6d6" }}>
                <span className="text-slate-600">$</span> access_request <span className="text-white">confirmed</span>
              </p>
              <p className="text-sm font-mono mt-2" style={{ color: "#06d6d6" }}>
                <span className="text-slate-600">$</span> you&apos;re on the list
              </p>
              <p className="text-xs mt-4 text-slate-600">
                We&apos;ll reach out when your spot is ready.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider block mb-1.5 text-slate-500">name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                  placeholder="Your name" className="input-terminal" />
              </div>
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider block mb-1.5 text-slate-500">
                  email <span style={{ color: "#E8731A" }}>*</span>
                </label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com" className="input-terminal" />
              </div>
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider block mb-1.5 text-slate-500">most desired feature</label>
                <select value={feature} onChange={(e) => setFeature(e.target.value)} className="select-terminal">
                  <option value="">Select...</option>
                  <option value="real-time-pl">Real-Time P&amp;L</option>
                  <option value="corporate-card">Corporate Card</option>
                  <option value="autonomous-execution">Autonomous Execution</option>
                  <option value="all">All of the above</option>
                  <option value="other">Other</option>
                </select>
                {feature === "other" && (
                  <input type="text" value={otherDetail} onChange={(e) => setOtherDetail(e.target.value)}
                    placeholder="Please specify..." className="input-terminal mt-2" />
                )}
              </div>
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider block mb-1.5 text-slate-500">what&apos;s your biggest pain?</label>
                <select value={pain} onChange={(e) => setPain(e.target.value)} className="select-terminal">
                  <option value="">Select...</option>
                  <option value="too-many-dashboards">Too many dashboards to check</option>
                  <option value="no-cost-per-customer">Can&apos;t see true cost-per-customer</option>
                  <option value="manual-reconciliation">Manual reconciliation takes hours</option>
                  <option value="no-ai-visibility">No visibility into AI spend</option>
                  <option value="fragmented-payments">Payment execution is fragmented</option>
                  <option value="dont-know-where-money-goes">Don&apos;t know where money is going</option>
                  <option value="other">Other</option>
                </select>
              </div>
              {error && <p className="text-red-400 text-xs font-mono">{error}</p>}
              <button type="submit" className="btn-primary w-full font-mono text-sm font-bold uppercase tracking-wider rounded-md">
                Submit
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Inline Waitlist (banner — button only, opens modal) ─── */
function WaitlistBannerForm({ onOpenModal }: { onOpenModal: () => void }) {
  return (
    <button onClick={onOpenModal} className="btn-primary">
      Join Waitlist
    </button>
  );
}

/* ─── Main Page ─── */
export default function Home() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      {modalOpen && <WaitlistModal onClose={() => setModalOpen(false)} />}

      {/* ═══ HERO ═══ */}
      <section className="relative px-6 py-16 md:py-0 md:min-h-screen md:flex md:items-center" style={{ background: "#EDE8DB" }}>
        <div className="relative z-10 max-w-6xl mx-auto w-full">
          <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
            {/* Left: text */}
            <div className="flex-1 text-center lg:text-left max-w-xl">
              <Logo size="large" />

              <h1 className="mt-6 text-2xl md:text-4xl font-bold leading-tight tracking-tight" style={{ color: "#2C2C2C" }}>
                Track and manage every token that powers your business.
              </h1>

              <p className="mt-4 text-sm md:text-base leading-relaxed" style={{ color: "#5A5647" }}>
                Unified intelligence and execution across all your
                finances&thinsp;&mdash;&thinsp;LLM inference, APIs, cloud,
                cryptocurrencies, and traditional banking. Tens of providers,
                one engine.
              </p>

              {/* Trust line */}
              <p className="mt-6 text-xs tracking-wider uppercase" style={{ color: "#8E8A7E" }}>
                Open source &middot; All data stays local &middot; No billing data leaves your machine
              </p>

              <div className="mt-7 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                <button className="btn-primary" onClick={() => setModalOpen(true)}>
                  Join the Waitlist
                </button>
                <a href="#install" className="btn-secondary">
                  Install Now
                </a>
              </div>

            </div>

            {/* Right: demo — stays dark */}
            <div className="flex-1 w-full flex justify-center">
              <div className="w-full max-w-xl">
                <AnimatedDemo />
              </div>
            </div>
          </div>

          {/* Provider marquee — full width, below both columns */}
          <div className="mt-14">
            <p className="text-xs uppercase tracking-widest font-bold mb-4 text-center"
              style={{ fontFamily: "var(--font-mono)", color: "#8E8A7E" }}>
              Connects to your existing stack
            </p>
            <ProviderMarquee />
          </div>
        </div>
      </section>

      {/* ═══ PROBLEM STATEMENT ═══ */}
      <section className="px-6 py-20 md:py-28" style={{ background: "#EDE8DB", borderTop: "1px solid #C4BBA8" }}>
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] mb-8" style={{ color: "#E8731A" }}>
            The Problem
          </p>

          <h2 className="text-xl md:text-3xl font-bold leading-snug mb-6" style={{ color: "#2C2C2C" }}>
            AI-native businesses run on&nbsp;tokens.
          </h2>

          <p className="text-base md:text-lg leading-relaxed mb-6" style={{ color: "#5A5647" }}>
            LLM inference, cloud compute, API calls, crypto&thinsp;&mdash;&thinsp;every
            service charges per unit. But your costs live in 14 separate
            dashboards, each with its own billing cycle, its own format. You&apos;re
            reconciling them in a spreadsheet.
          </p>

          <div className="pull-quote text-left max-w-xl mx-auto">
            <p className="text-base md:text-xl font-semibold" style={{ color: "#2C2C2C" }}>
              You don&apos;t have a spending problem.{" "}
              <span style={{ color: "#E8731A" }}>
                You have a visibility and optimization&nbsp;problem.
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* ═══ BENEFITS + WAITLIST ═══ */}
      <section className="px-6 py-20 md:py-28" style={{ background: "#E5E0D2", borderTop: "1px solid #C4BBA8" }}>
        <div className="max-w-5xl mx-auto">
          <p className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] mb-4 text-center"
            style={{ color: "#E8731A" }}>
            How ANVX Helps
          </p>
          <h2 className="text-xl md:text-3xl font-bold text-center mb-12" style={{ color: "#2C2C2C" }}>
            One platform for every token you spend.
          </h2>

          {/* 3-col grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto" style={{ gridAutoRows: "1fr" }}>
            {/* Card 01 — active, accent border */}
            <div className="p-4 card-hover flex flex-col"
              style={{ background: "#F5F1E8", border: "2px solid #E8731A", boxShadow: "0 0 16px rgba(232, 115, 26, 0.08)" }}>
              <span className="text-3xl font-bold font-mono block mb-2" style={{ color: "#E8731A", opacity: 0.2 }}>01</span>
              <h3 className="text-sm font-semibold mb-1" style={{ color: "#2C2C2C" }}>Persistent, Real-Time P&amp;L</h3>
              <p className="text-xs leading-relaxed flex-1" style={{ color: "#5A5647" }}>
                All your accounts in one view&thinsp;&mdash;&thinsp;every provider,
                every transaction, and all your money in one financial picture.
              </p>
              <a href="#install" className="btn-secondary btn-sm mt-3 self-start" style={{ borderColor: "#E8731A", color: "#E8731A" }}>
                Install now &darr;
              </a>
            </div>

            {/* Card 02 */}
            <div className="p-4 card-hover flex flex-col"
              style={{ background: "#F5F1E8", border: "1px solid #C4BBA8" }}>
              <div className="flex items-start justify-between">
                <span className="text-3xl font-bold font-mono block mb-2" style={{ color: "#E8731A", opacity: 0.2 }}>02</span>
                <span className="text-[9px] font-bold px-1.5 py-0.5" style={{ fontFamily: "var(--font-mono)", color: "#22d3ee", border: "1px solid #22d3ee" }}>COMING SOON</span>
              </div>
              <h3 className="text-sm font-semibold mb-1" style={{ color: "#2C2C2C" }}>Corporate Card &amp; Wallet</h3>
              <p className="text-xs leading-relaxed flex-1" style={{ color: "#5A5647" }}>
                One card for all your business spending. Set controls, track
                every dollar, and stay on top of your P&amp;L.
              </p>
            </div>

            {/* Card 03 */}
            <div className="p-4 card-hover flex flex-col"
              style={{ background: "#F5F1E8", border: "1px solid #C4BBA8" }}>
              <div className="flex items-start justify-between">
                <span className="text-3xl font-bold font-mono block mb-2" style={{ color: "#E8731A", opacity: 0.2 }}>03</span>
                <span className="text-[9px] font-bold px-1.5 py-0.5" style={{ fontFamily: "var(--font-mono)", color: "#22d3ee", border: "1px solid #22d3ee" }}>COMING SOON</span>
              </div>
              <h3 className="text-sm font-semibold mb-1" style={{ color: "#2C2C2C" }}>Autonomous Execution</h3>
              <p className="text-xs leading-relaxed flex-1" style={{ color: "#5A5647" }}>
                Automatically send payments, settle invoices, and execute
                transactions&thinsp;&mdash;&thinsp;optimized to your business&apos;
                finances.
              </p>
            </div>
          </div>

          {/* Waitlist banner */}
          <div className="mt-10 py-8 text-center" style={{ borderTop: "1px solid #C4BBA8", borderBottom: "1px solid #C4BBA8" }}>
            <p className="text-xs mb-4 max-w-xl mx-auto leading-relaxed" style={{ color: "#5A5647" }}>
              Join the waitlist for your ANVX card, digital wallet, and
              integrated engine&thinsp;&mdash;&thinsp;real-time P&amp;L, smart
              card, and automated execution.
            </p>
            <WaitlistBannerForm onOpenModal={() => setModalOpen(true)} />
          </div>
        </div>
      </section>

      {/* ═══ INSTALL ═══ */}
      <section id="install" className="section-full relative px-6" style={{ background: "#EDE8DB", borderTop: "1px solid #C4BBA8" }}>
        <div className="relative z-10 max-w-3xl mx-auto w-full py-20 md:py-0">
          <p className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] mb-4 text-center" style={{ color: "#8E8A7E" }}>
            Get Started
          </p>
          <h2 className="text-xl md:text-3xl font-bold text-center mb-3" style={{ color: "#2C2C2C" }}>
            The intelligence layer is available now.
          </h2>
          <p className="text-sm text-center mb-10 max-w-md mx-auto leading-relaxed" style={{ color: "#5A5647" }}>
            Available now as a CLI tool and AI assistant integration. Install in under a minute.
          </p>

          {/* Stacked cards */}
          <div className="flex flex-col gap-5 max-w-xl mx-auto">
            <div className="p-6 card-hover" style={{ background: "#F5F1E8", border: "1px solid #C4BBA8" }}>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "#E8731A" }} />
                <h3 className="text-sm font-semibold" style={{ color: "#2C2C2C" }}>OpenClaw Skill</h3>
              </div>
              <p className="text-xs mb-4" style={{ color: "#8E8A7E" }}>
                Install directly from ClawHub with one command.
              </p>
              <div className="code-block rounded-md">
                <code>clawhub install token-economy-intel</code>
                <CopyButton text="clawhub install token-economy-intel" />
              </div>
            </div>

            <div className="p-6 card-hover" style={{ background: "#F5F1E8", border: "1px solid #C4BBA8" }}>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "#0891b2" }} />
                <h3 className="text-sm font-semibold" style={{ color: "#2C2C2C" }}>MCP Server &amp; Source</h3>
              </div>
              <p className="text-xs mb-4" style={{ color: "#8E8A7E" }}>
                Works with Claude Desktop, ChatGPT, and any MCP-compatible client.
              </p>
              <a href="https://github.com/tje8x/token-economy-intel"
                className="inline-flex items-center gap-1 text-sm font-medium transition-colors hover:underline"
                style={{ color: "#0891b2" }}>
                View on GitHub &rarr;
              </a>
              <p className="text-[11px] mt-3" style={{ color: "#B0AA9C" }}>
                MIT-0 License &middot; All data stays local
              </p>
            </div>
          </div>

          {/* Provider marquee */}
          <div className="mt-12">
            <ProviderMarquee />
          </div>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="px-6 py-8" style={{ background: "#E5E0D2", borderTop: "1px solid #C4BBA8" }}>
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Logo size="small" />
            <span className="text-[11px]" style={{ color: "#8E8A7E" }}>
              Open source &middot; MIT-0 License
            </span>
          </div>
          <div className="flex items-center gap-5 text-xs">
            <a href="https://github.com/tje8x/token-economy-intel" className="transition-colors hover:underline" style={{ color: "#8E8A7E" }}>
              GitHub
            </a>
            <span className="text-[11px]" style={{ color: "#B0AA9C" }}>&copy; 2026 ANVX</span>
          </div>
        </div>
      </footer>
    </>
  );
}
