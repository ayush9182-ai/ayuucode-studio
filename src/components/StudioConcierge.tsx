"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageSquare, Send, X } from "lucide-react";
import { formatStudioCurrency, RegionCode, studioConfig } from "@/config/studio";

interface ConciergeProps {
  region: RegionCode;
  onJumpToBooking: (serviceId?: string) => void;
}

interface ChatMsg {
  role: "assistant" | "user";
  text: string;
}

function answerStudioQuery(rawQ: string, region: RegionCode): { answer: string; suggestedService?: string } {
  const q = rawQ.toLowerCase().trim();
  const isIn = region === "IN";

  if (/3d|three\.?js|webgl|animation|monolith/.test(q)) {
    const svc = studioConfig.services.find((s) => s.id === "three-experience")!;
    return {
      suggestedService: svc.id,
      answer: isIn
        ? `3D / Three.js Brand Experience ${formatStudioCurrency(svc.priceInr, svc.priceUsd, region)} se start hota hai (${svc.baseDays} din). Smooth 60fps mobile fallback ke saath!`
        : `Our 3D / Three.js Experience starts at ${formatStudioCurrency(svc.priceInr, svc.priceUsd, region)} (${svc.baseDays} days), with adaptive DPR and zero mobile lag.`,
    };
  }
  if (/gift|story|birthday|anniversary|proposal|present/.test(q)) {
    const svc = studioConfig.services.find((s) => s.id === "interactive-story")!;
    return {
      suggestedService: svc.id,
      answer: isIn
        ? `Interactive Gift & Story Web App ${formatStudioCurrency(svc.priceInr, svc.priceUsd, region)} mein (${svc.baseDays} din) ready hota hai — custom chapters, audio & particle reveal ke saath.`
        : `Interactive Story & Gift experiences start at ${formatStudioCurrency(svc.priceInr, svc.priceUsd, region)} with ~${svc.baseDays}-day delivery.`,
    };
  }
  if (/ai|agent|bot|automation|webhook|assistant/.test(q)) {
    const svc = studioConfig.services.find((s) => s.id === "ai-automation")!;
    return {
      suggestedService: svc.id,
      answer: isIn
        ? `Custom AI Agent & Automation Suite ${formatStudioCurrency(svc.priceInr, svc.priceUsd, region)} se start hota hai (${svc.baseDays} din) — safe lead routing aur email webhooks ke saath.`
        : `Custom AI Assistants & Workflow Automations start at ${formatStudioCurrency(svc.priceInr, svc.priceUsd, region)} (~${svc.baseDays} days).`,
    };
  }
  if (/advance|upi|paypal|pay|payment|refund|revision/.test(q)) {
    return {
      answer: isIn
        ? `Slot lock karne ke liye 40% UPI advance lagta hai, 30% live staging preview approve karne ke baad, aur 30% final source handover par. 2 revision rounds + 14 din support included hai.`
        : `Booking requires a 40% PayPal/Wise retainer, 30% at staging approval, and 30% at source handover. Includes 2 revision rounds and 14-day post-launch support.`,
    };
  }
  if (/time|how long|days|kitne din|fast|rush|urgent/.test(q)) {
    return {
      answer: isIn
        ? `Standard websites 4–6 din aur 3D/AI builds 9–10 din mein ready hote hain. Priority Express add-on se delivery ~40% faster ho jaati hai.`
        : `Standard builds ship in 4–6 days; 3D WebGL or AI systems ship in 9–10 days. Add Priority Express for rapid 48–72h delivery.`,
    };
  }

  const storySvc = studioConfig.services.find((s) => s.id === "interactive-story") || studioConfig.services[0];
  const webSvc = studioConfig.services.find((s) => s.id === "web-flagship") || studioConfig.services[1];
  const threeSvc = studioConfig.services.find((s) => s.id === "three-experience") || studioConfig.services[2];
  const aiSvc = studioConfig.services.find((s) => s.id === "ai-automation") || studioConfig.services[3];

  return {
    answer: isIn
      ? `AyuuCode Studio ultra-affordable builds craft karta hai: Gift Stories (${formatStudioCurrency(storySvc.priceInr, storySvc.priceUsd, region)}), Websites (${formatStudioCurrency(webSvc.priceInr, webSvc.priceUsd, region)}), 3D Three.js sites (${formatStudioCurrency(threeSvc.priceInr, threeSvc.priceUsd, region)}), aur AI Automations (${formatStudioCurrency(aiSvc.priceInr, aiSvc.priceUsd, region)}). Price, timeline ya 3D demo ke baare mein poochho!`
      : `AyuuCode Studio builds interactive gifts (${formatStudioCurrency(storySvc.priceInr, storySvc.priceUsd, region)}), flagship websites (${formatStudioCurrency(webSvc.priceInr, webSvc.priceUsd, region)}), 3D WebGL experiences (${formatStudioCurrency(threeSvc.priceInr, threeSvc.priceUsd, region)}), and AI workflows (${formatStudioCurrency(aiSvc.priceInr, aiSvc.priceUsd, region)}). Ask anything!`,
  };
}

export default function StudioConcierge({ region, onJumpToBooking }: ConciergeProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      text:
        region === "IN"
          ? "Namaste! Main AyuuCode Studio AI Concierge hoon. Pricing, 3D tech, timeline ya booking ke baare mein kuch bhi poochho."
          : "Welcome to AyuuCode Studio. Ask me about pricing tiers, 3D WebGL performance, turnaround times, or advance policy.",
    },
  ]);

  const sendQuestion = (questionText: string) => {
    const clean = questionText.trim();
    if (!clean) return;
    const { answer } = answerStudioQuery(clean, region);
    setMessages((prev) => [...prev, { role: "user", text: clean }, { role: "assistant", text: answer }]);
    setInput("");
  };

  const quickChips =
    region === "IN"
      ? ["3D website price?", "Advance payment policy?", "Kitne din mein ready hoga?"]
      : ["3D landing page cost?", "Advance & revision policy?", "Estimated turnaround?"];

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="apple-glass mb-3 flex w-[340px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2">
                <img src="/logo-mark.png" alt="" width={18} height={18} className="h-4.5 w-4.5 rounded object-contain" />
                <span className="text-xs font-semibold tracking-wider text-white">
                  AYUUCODE AI CONCIERGE
                </span>
              </div>
              <button
                type="button"
                aria-label="Close concierge"
                onClick={() => setOpen(false)}
                className="rounded-full p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-64 space-y-2.5 overflow-y-auto px-4 py-3 text-xs leading-relaxed">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`rounded-2xl px-3.5 py-2.5 ${
                    m.role === "user"
                      ? "ml-8 bg-[#2997ff]/20 text-white border border-[#2997ff]/30"
                      : "mr-6 bg-white/5 text-zinc-200 border border-white/10"
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 px-4 pb-2">
              {quickChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendQuestion(chip)}
                  className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-zinc-300 transition hover:border-[#2997ff]/50 hover:text-white"
                >
                  {chip}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onJumpToBooking();
                }}
                className="rounded-full border border-[#2997ff]/40 bg-[#2997ff]/15 px-2.5 py-1 text-[11px] font-medium text-[#60a5fa] transition hover:bg-[#2997ff]/25"
              >
                {region === "IN" ? "Book Slot →" : "Book Build →"}
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(input);
              }}
              className="flex items-center gap-2 border-t border-white/10 px-3 py-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={region === "IN" ? "Price ya delivery poochho..." : "Ask pricing or timeline..."}
                className="w-full bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2997ff] text-white transition hover:bg-[#3b82f6]"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="apple-glass flex items-center gap-2 rounded-full px-4 py-3 text-xs font-semibold tracking-wide text-white shadow-2xl transition hover:scale-[1.03] hover:border-[#2997ff]/50"
      >
        <MessageSquare className="h-4 w-4 text-[#2997ff]" />
        <span>{region === "IN" ? "Studio AI Help" : "AI Concierge"}</span>
      </button>
    </div>
  );
}
