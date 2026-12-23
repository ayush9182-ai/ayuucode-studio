"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Check,
  Gift,
  Heart,
  Layers,
  Monitor,
  Send,
  Sliders,
  Smartphone,
  Volume2,
  Zap,
} from "lucide-react";
import {
  formatStudioCurrency,
  RegionCode,
  studioConfig,
  StudioTemplate,
} from "@/config/studio";

interface InteractiveTemplatesProps {
  region: RegionCode;
  onSelectTemplate: (template: StudioTemplate) => void;
}

export default function InteractiveTemplates({
  region,
  onSelectTemplate,
}: InteractiveTemplatesProps) {
  const [activeId, setActiveId] = useState<StudioTemplate["id"]>("gift-reveal");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");

  // 1. Gift Reveal live state
  const [giftName, setGiftName] = useState("Ananya");
  const [giftUnlocked, setGiftUnlocked] = useState(false);
  const [giftChapter, setGiftChapter] = useState(0);

  // 2. Portfolio live state
  const [portAccent, setPortAccent] = useState("#2997ff");
  const [portFilter, setPortFilter] = useState<"all" | "3d" | "ai">("all");
  const [portPinged, setPortPinged] = useState(false);

  // 3. Product Drop live state
  const [watchFinish, setWatchFinish] = useState<"obsidian" | "cobalt" | "titanium">("cobalt");
  const [watchTilt, setWatchTilt] = useState(14);
  const [hotspotIdx, setHotspotIdx] = useState(0);

  // 4. AI Desk live state
  const [botInput, setBotInput] = useState("");
  const [botLog, setBotLog] = useState<{ role: "user" | "bot"; text: string; tag?: string }[]>([
    {
      role: "bot",
      text:
        region === "IN"
          ? "Namaste! Main Pulse AI hoon. Niche quick prompt dabao ya apna sawal likho!"
          : "Hey! I'm Pulse AI. Tap a quick prompt or ask about pricing and launch timelines.",
      tag: "ONLINE",
    },
  ]);

  const activeTemplate =
    studioConfig.templates.find((t) => t.id === activeId) || studioConfig.templates[0];

  const handleBotSend = (msgText: string) => {
    const clean = msgText.trim();
    if (!clean) return;
    let reply =
      region === "IN"
        ? "Aapka inquiry note kar liya! ₹99 Gift se lekar ₹1,499 AI suite tak sab custom banta hai. Slot lock karein?"
        : "Got it! Custom sites ship from $3 for gift reveals up to $29 for full AI workflows.";
    let tag = "CRM LOGGED ✓";

    const lower = clean.toLowerCase();
    if (lower.includes("price") || lower.includes("99") || lower.includes("quote")) {
      reply =
        region === "IN"
          ? "Interactive Gift ₹99, Business Site ₹499, aur 3D Landing Page ₹999 mein 48h preview ke saath ready hota hai!"
          : "Starter interactive links start at $3, portfolios $9, and 3D WebGL experiences at $19.";
      tag = "ESTIMATOR SYNCED";
    } else if (lower.includes("book") || lower.includes("demo") || lower.includes("slot")) {
      reply =
        region === "IN"
          ? "Slot reserved in queue! Niche 'Book This Template' dabakar instant FamPay QR receipt paayein."
          : "Your slot is ready! Click 'Book This Template' below to finalize your brief.";
      tag = "WEBHOOK TRIGGERED";
    }

    setBotLog((prev) => [
      ...prev.slice(-4),
      { role: "user", text: clean },
      { role: "bot", text: reply, tag },
    ]);
    setBotInput("");
  };

  return (
    <section id="templates" className="scroll-mt-24 py-16">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#2997ff]">
            INTERACTIVE TEMPLATE SANDBOX
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            {region === "IN" ? "Live Templates Khud Try Karo" : "Test Live Interactive Templates"}
          </h2>
        </div>
        <p className="max-w-md text-sm text-zinc-400">
          {region === "IN"
            ? "Book karne se pehle har template ko click, type aur customize karke live feel karo — Desktop aur Mobile dono modes mein."
            : "Interact with working prototypes before ordering — customize text, colors, angles, and AI flows live."}
        </p>
      </div>

      {/* Template Picker Grid */}
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {studioConfig.templates.map((tpl) => {
          const isActive = tpl.id === activeId;
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setActiveId(tpl.id)}
              className={`rounded-2xl border p-4 text-left transition ${
                isActive
                  ? "border-white/40 bg-white/[0.08] shadow-[0_0_25px_rgba(41,151,255,0.16)]"
                  : "border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.04]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold"
                  style={{
                    backgroundColor: `${tpl.accentHex}22`,
                    color: tpl.accentHex,
                  }}
                >
                  {tpl.tag}
                </span>
                <span className="font-mono text-sm font-semibold text-white">
                  {formatStudioCurrency(tpl.priceInr, tpl.priceUsd, region)}
                </span>
              </div>
              <div className="mt-2.5 text-sm font-semibold text-white">{tpl.title}</div>
              <div className="mt-1 text-[11px] leading-relaxed text-zinc-400">
                {tpl.category[region]}
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Browser / Mobile Preview Frame */}
      <div className="apple-glass overflow-hidden rounded-[2rem]">
        {/* Top Window Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-black/50 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
              <span className="h-2.5 w-2.5 rounded-full bg-zinc-600" />
            </div>
            <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-zinc-300">
              preview.ayuucode.studio/{activeTemplate.id}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Desktop / Mobile preview switch */}
            <div className="flex items-center rounded-full border border-white/10 bg-white/[0.04] p-0.5">
              <button
                type="button"
                aria-label="Desktop preview"
                onClick={() => setViewport("desktop")}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] transition ${
                  viewport === "desktop" ? "bg-white text-black" : "text-zinc-400 hover:text-white"
                }`}
              >
                <Monitor className="h-3 w-3" />
                <span className="hidden sm:inline">Desktop</span>
              </button>
              <button
                type="button"
                aria-label="Mobile preview"
                onClick={() => setViewport("mobile")}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] transition ${
                  viewport === "mobile" ? "bg-white text-black" : "text-zinc-400 hover:text-white"
                }`}
              >
                <Smartphone className="h-3 w-3" />
                <span className="hidden sm:inline">Mobile</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onSelectTemplate(activeTemplate)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2997ff] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#3b82f6]"
            >
              <span>
                {region === "IN"
                  ? `Book Template (${formatStudioCurrency(activeTemplate.priceInr, activeTemplate.priceUsd, region)})`
                  : `Use Template (${formatStudioCurrency(activeTemplate.priceInr, activeTemplate.priceUsd, region)})`}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Interactive Stage */}
        <div className="flex justify-center bg-[#060609]/80 p-4 sm:p-8">
          <motion.div
            layout
            transition={{ duration: 0.28 }}
            className={`w-full overflow-hidden rounded-3xl border border-white/15 bg-[#090a0f] shadow-2xl ${
              viewport === "mobile" ? "max-w-[360px]" : "max-w-4xl"
            }`}
          >
            <AnimatePresence mode="wait">
              {/* TEMPLATE 1: GIFT & BIRTHDAY REVEAL */}
              {activeId === "gift-reveal" && (
                <motion.div
                  key="tpl-gift"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="relative p-6 sm:p-8"
                  style={{
                    background:
                      "radial-gradient(circle at 80% 15%, rgba(244,63,94,0.2), transparent 55%), #090a0f",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div className="flex items-center gap-2 font-mono text-xs text-rose-400">
                      <Gift className="h-4 w-4" />
                      <span>LIVE INTERACTIVE GIFT DEMO</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-zinc-400">Naam badlo:</span>
                      <input
                        type="text"
                        value={giftName}
                        onChange={(e) => setGiftName(e.target.value.slice(0, 24))}
                        aria-label="Recipient name"
                        className="w-32 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs text-white focus:border-rose-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-6 text-center">
                    <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-[11px] text-rose-300">
                      <Volume2 className="h-3.5 w-3.5" />
                      <span>Custom Voice & Particle Reveal</span>
                    </div>
                    <h3 className="mt-4 text-2xl font-semibold text-white sm:text-3xl">
                      {giftUnlocked
                        ? `Happy Special Day, ${giftName || "Friend"}!`
                        : `A Secret Surprise Waits For ${giftName || "You"}`}
                    </h3>
                    <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-zinc-400">
                      {giftUnlocked
                        ? [
                            "Chapter 01: Woh pehli mulakat aur endless late-night hansi — sab kuchh is custom site par hamesha ke liye save hai.",
                            "Chapter 02: Tumhari har chhoti wish aur memory ko humne interactive 3D stars ke saath sajaya hai.",
                            "Chapter 03: Sirf ₹99 mein aisi personalized link apne special person ko bhejo!",
                          ][giftChapter]
                        : "Neeche button click karke gift unlock karein aur 3 interactive chapters browse karein."}
                    </p>

                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => setGiftUnlocked((v) => !v)}
                        className="inline-flex items-center gap-2 rounded-full bg-rose-500 px-5 py-2.5 text-xs font-semibold text-white shadow-[0_0_24px_rgba(244,63,94,0.45)] transition hover:scale-105"
                      >
                        <Heart className="h-3.5 w-3.5" />
                        <span>{giftUnlocked ? "Lock Box" : "Tap to Unlock Surprise"}</span>
                      </button>

                      {giftUnlocked && (
                        <button
                          type="button"
                          onClick={() => setGiftChapter((c) => (c + 1) % 3)}
                          className="rounded-full border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs text-white transition hover:bg-white/10"
                        >
                          Next Memory ({giftChapter + 1}/3) →
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TEMPLATE 2: CREATOR PORTFOLIO */}
              {activeId === "dev-portfolio" && (
                <motion.div
                  key="tpl-port"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="p-6 sm:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                        PORTFOLIO TEMPLATE · LIVE THEME SWITCHER
                      </div>
                      <h3 className="mt-1 text-lg font-semibold text-white">Aarav Mehta · Designer</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      {["#2997ff", "#30d158", "#bf5af2"].map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          aria-label={`Switch theme ${hex}`}
                          onClick={() => setPortAccent(hex)}
                          className={`h-5 w-5 rounded-full border-2 transition ${
                            portAccent === hex ? "scale-110 border-white" : "border-transparent opacity-70"
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex gap-1.5">
                      {(["all", "3d", "ai"] as const).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setPortFilter(tab)}
                          className={`rounded-full px-3 py-1 text-[11px] font-medium uppercase transition ${
                            portFilter === tab
                              ? "text-black"
                              : "border border-white/10 bg-white/[0.04] text-zinc-300"
                          }`}
                          style={portFilter === tab ? { backgroundColor: portAccent } : undefined}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPortPinged(true);
                        setTimeout(() => setPortPinged(false), 1800);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-black transition"
                      style={{ backgroundColor: portAccent }}
                    >
                      {portPinged ? <Check className="h-3 w-3" /> : <Zap className="h-3 w-3" />}
                      <span>{portPinged ? "Invite Sent!" : "Hire Me"}</span>
                    </button>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    {[
                      { name: "Nova Spatial UI", type: "3d", metric: "60fps WebGL" },
                      { name: "VoiceFlow CRM", type: "ai", metric: "2.4x Faster" },
                      { name: "Aura Minimal Store", type: "3d", metric: "99 Lighthouse" },
                    ]
                      .filter((item) => portFilter === "all" || item.type === portFilter)
                      .map((item) => (
                        <div
                          key={item.name}
                          className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-white/25"
                        >
                          <div className="font-mono text-[10px] uppercase" style={{ color: portAccent }}>
                            {item.type}
                          </div>
                          <div className="mt-1.5 text-sm font-semibold text-white">{item.name}</div>
                          <div className="mt-2 text-[11px] text-zinc-400">{item.metric}</div>
                        </div>
                      ))}
                  </div>
                </motion.div>
              )}

              {/* TEMPLATE 3: 3D PRODUCT DROP */}
              {activeId === "product-drop" && (
                <motion.div
                  key="tpl-drop"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="p-6 sm:p-8"
                >
                  <div className="grid items-center gap-6 sm:grid-cols-2">
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-black/50 p-6">
                      {/* CSS 3D Interactive Perspective Card */}
                      <div
                        className="relative flex h-44 w-44 items-center justify-center rounded-[2rem] border border-white/20 transition-transform duration-300"
                        style={{
                          transform: `perspective(700px) rotateY(${watchTilt}deg) rotateX(8deg)`,
                          background:
                            watchFinish === "cobalt"
                              ? "linear-gradient(135deg, #1d4ed8, #0f172a)"
                              : watchFinish === "titanium"
                              ? "linear-gradient(135deg, #52525b, #18181b)"
                              : "linear-gradient(135deg, #09090b, #27272a)",
                          boxShadow:
                            watchFinish === "cobalt"
                              ? "0 20px 50px rgba(41,151,255,0.35)"
                              : "0 20px 50px rgba(168,85,247,0.22)",
                        }}
                      >
                        <div className="h-24 w-24 rounded-full border-4 border-white/30 bg-black/70 flex items-center justify-center font-mono text-xs text-white">
                          KRONOS X
                        </div>
                      </div>
                      <div className="mt-4 flex w-full items-center gap-2">
                        <Sliders className="h-3.5 w-3.5 text-zinc-400" />
                        <input
                          type="range"
                          min={-35}
                          max={35}
                          value={watchTilt}
                          onChange={(e) => setWatchTilt(Number(e.target.value))}
                          aria-label="Rotate 3D product angle"
                          className="w-full accent-[#2997ff]"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-widest text-purple-400">
                          INTERACTIVE CONFIGURATOR
                        </span>
                        <h3 className="mt-1 text-xl font-semibold text-white">Kronos Spatial Pod</h3>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {(
                          [
                            { id: "obsidian", label: "Obsidian" },
                            { id: "cobalt", label: "Cobalt Blue" },
                            { id: "titanium", label: "Raw Titanium" },
                          ] as const
                        ).map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setWatchFinish(f.id)}
                            className={`rounded-full border px-3 py-1 text-[11px] transition ${
                              watchFinish === f.id
                                ? "border-white bg-white text-black font-semibold"
                                : "border-white/15 bg-white/[0.04] text-zinc-300"
                            }`}
                          >
                            {f.label}
                          </button>
                        ))}
                      </div>

                      <div className="space-y-2 border-t border-white/10 pt-3">
                        <div className="flex gap-1.5">
                          {["Audio", "Battery", "Frame"].map((h, i) => (
                            <button
                              key={h}
                              type="button"
                              onClick={() => setHotspotIdx(i)}
                              className={`rounded-full px-2.5 py-1 font-mono text-[10px] transition ${
                                hotspotIdx === i
                                  ? "bg-purple-500/25 text-purple-300 border border-purple-400/50"
                                  : "bg-white/[0.04] text-zinc-400"
                              }`}
                            >
                              <Layers className="mr-1 inline h-3 w-3" />
                              {h}
                            </button>
                          ))}
                        </div>
                        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs text-zinc-300">
                          {[
                            "Spatial 360° Driver with studio-grade lossless tuning.",
                            "42-hour battery life + magnetic MagCharge dock.",
                            "Grade-5 brushed titanium unibody with anti-fingerprint coat.",
                          ][hotspotIdx]}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TEMPLATE 4: AI RECEPTIONIST BOT */}
              {activeId === "ai-desk" && (
                <motion.div
                  key="tpl-ai"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="p-6 sm:p-8"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <Bot className="h-4 w-4 text-[#30d158]" />
                      <span className="text-xs font-semibold text-white">Pulse AI Desk Simulator</span>
                    </div>
                    <span className="rounded-full bg-[#30d158]/15 px-2.5 py-0.5 font-mono text-[10px] text-[#30d158]">
                      AUTO WEBHOOK LIVE
                    </span>
                  </div>

                  <div className="mt-4 max-h-48 space-y-2.5 overflow-y-auto pr-1 text-xs">
                    {botLog.map((entry, idx) => (
                      <div
                        key={idx}
                        className={`rounded-2xl px-3.5 py-2.5 ${
                          entry.role === "user"
                            ? "ml-10 bg-[#2997ff]/20 border border-[#2997ff]/30 text-white"
                            : "mr-6 bg-white/[0.05] border border-white/10 text-zinc-200"
                        }`}
                      >
                        {entry.tag && (
                          <div className="mb-1 font-mono text-[9px] text-[#30d158]">{entry.tag}</div>
                        )}
                        <div>{entry.text}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {["Price kya hai?", "Book demo slot", "3D website timeline?"].map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleBotSend(q)}
                        className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[11px] text-zinc-300 hover:border-[#30d158]/50 hover:text-white"
                      >
                        {q}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleBotSend(botInput);
                    }}
                    className="mt-3 flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3.5 py-2"
                  >
                    <input
                      type="text"
                      value={botInput}
                      onChange={(e) => setBotInput(e.target.value)}
                      placeholder={
                        region === "IN" ? "Yahan kuchh likh kar bot test karo..." : "Type to test AI reply..."
                      }
                      className="w-full bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Test AI message"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#30d158] text-black"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
