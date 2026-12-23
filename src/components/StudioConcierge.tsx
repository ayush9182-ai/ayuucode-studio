"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  Check,
  Copy,
  Loader2,
  MessageCircle,
  MessageSquare,
  Send,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { RegionCode, studioConfig } from "@/config/studio";
import UpiQrCard from "@/components/UpiQrCard";

interface ConciergeProps {
  region: RegionCode;
  onJumpToBooking: (serviceId?: string) => void;
}

interface ChatMsg {
  role: "assistant" | "user";
  text: string;
}

interface NegotiationState {
  stage: "normal" | "awaiting_budget" | "effort_explained" | "discount_ready";
  statedBudgetInr: number | null;
  statedBudgetUsd: number | null;
  advanceInr: number | null;
  advanceUsd: number | null;
  pushbackCount: number;
  discountUnlocked: boolean;
}

interface DiscountReceipt {
  bookingId: string;
  agreedTotalText: string;
  advanceText: string;
  advanceInr: number;
  clientName: string;
  clientWhatsapp: string;
  brief: string;
  emailWarning?: string;
}

const INITIAL_NEGOTIATION: NegotiationState = {
  stage: "normal",
  statedBudgetInr: null,
  statedBudgetUsd: null,
  advanceInr: null,
  advanceUsd: null,
  pushbackCount: 0,
  discountUnlocked: false,
};

export default function StudioConcierge({ region, onJumpToBooking }: ConciergeProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [aiSource, setAiSource] = useState<string>("live");
  const [negState, setNegState] = useState<NegotiationState>(INITIAL_NEGOTIATION);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      text:
        region === "IN"
          ? "Namaste! Main AyuuCode Studio AI Help hoon. Custom Websites, Three.js 3D, pricing ya apni requirement ke baare mein kuch bhi poochhein!"
          : "Welcome to AyuuCode Studio! Ask me anything about custom websites, Three.js 3D experiences, pricing, or timelines.",
    },
  ]);

  // Dedicated 2nd Discount Form Modal (only accessible AFTER AI negotiation unlocks it)
  const [discountFormOpen, setDiscountFormOpen] = useState(false);
  const [dName, setDName] = useState("");
  const [dEmail, setDEmail] = useState("");
  const [dWhatsapp, setDWhatsapp] = useState("");
  const [dBrief, setDBrief] = useState("");
  const [dDeadline, setDDeadline] = useState("");
  const [dSubmitting, setDSubmitting] = useState(false);
  const [dError, setDError] = useState("");
  const [discountReceipt, setDiscountReceipt] = useState<DiscountReceipt | null>(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  const listRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, thinking, negState.discountUnlocked]);

  const sendQuestion = async (questionText: string) => {
    const clean = questionText.trim();
    if (!clean || thinking) return;

    const nextMessages: ChatMsg[] = [...messages, { role: "user", text: clean }];
    setMessages(nextMessages);
    setInput("");
    setThinking(true);

    try {
      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages,
          region,
          state: negState,
        }),
      });
      const data = await res.json();
      if (data?.state) {
        setNegState(data.state as NegotiationState);
      }
      if (data?.aiSource) {
        setAiSource(String(data.aiSource));
      }
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            String(data?.answer || "").trim() ||
            (region === "IN"
              ? "Thodi network problem aayi — aap direct niche Booking Form se requirement bhej sakte hain!"
              : "Network hiccup — feel free to use the Booking section below!"),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            region === "IN"
              ? "Connection slow hai. Aap apni website requirement direct neeche Booking form mein bhi daal sakte hain!"
              : "Connection interrupted. You can still submit your request directly in the Booking section below.",
        },
      ]);
    } finally {
      setThinking(false);
    }
  };

  const budgetDisplayText =
    region === "IN"
      ? `₹${negState.statedBudgetInr ?? 50}`
      : `$${negState.statedBudgetUsd ?? 2}`;
  const advanceDisplayText =
    region === "IN"
      ? `₹${negState.advanceInr ?? 20}`
      : `$${negState.advanceUsd ?? 1}`;
  const advanceInrVal = Math.max(10, Number(negState.advanceInr || 20));
  const totalInrVal = Math.max(20, Number(negState.statedBudgetInr || 50));

  const submitDiscountRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setDError("");
    if (dName.trim().length < 2 || !dEmail.includes("@") || dWhatsapp.trim().length < 6) {
      setDError(
        region === "IN"
          ? "Poora Naam, valid Email aur WhatsApp number daalein."
          : "Please provide valid Name, Email, and WhatsApp."
      );
      return;
    }
    setDSubmitting(true);
    try {
      const briefText =
        dBrief.trim() || `Negotiated Custom Discount Request (${budgetDisplayText})`;
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: dName.trim(),
          email: dEmail.trim(),
          whatsapp: dWhatsapp.trim(),
          serviceId: "custom-discount-budget",
          serviceTitle: `Custom Discount Build (${budgetDisplayText} · AI Boss Approval)`,
          addons: [],
          region,
          estimatedAmount: budgetDisplayText,
          estimatedInr: totalInrVal,
          estimatedUsd: negState.statedBudgetUsd ?? 1,
          advanceAmount: advanceDisplayText,
          advanceInr: advanceInrVal,
          isDiscountRequest: true,
          timelineDays: 4,
          deadline: dDeadline.trim() || "Flexible",
          brief: `[SPECIAL BUDGET NEGOTIATED VIA AI CONCIERGE: Total ${budgetDisplayText} | 40% Advance QR: ${advanceDisplayText}]\n${briefText}`,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Unable to submit discount request.");
      }

      let finalEmailSent = Boolean(data.emailSent);
      let emailWarning: string | undefined;
      if (!finalEmailSent && data.clientSubmitKey) {
        try {
          const wRes = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
              access_key: data.clientSubmitKey,
              subject: `[AyuuCode DISCOUNT REQUEST] ${data.bookingId} — ${dName.trim()} (${budgetDisplayText} | Adv ${advanceDisplayText})`,
              from_name: "AyuuCode Studio Discount Concierge",
              replyto: dEmail.trim(),
              booking_id: data.bookingId,
              name: dName.trim(),
              email: dEmail.trim(),
              whatsapp: dWhatsapp.trim(),
              negotiated_budget: budgetDisplayText,
              advance_due: advanceDisplayText,
              message: `[DISCOUNT REQUEST FOR BOSS APPROVAL]\n${briefText}`,
            }),
          });
          const wData = await wRes.json().catch(() => ({}));
          if (wRes.ok && wData?.success) finalEmailSent = true;
          else emailWarning = String(wData?.message || `Email status ${wRes.status}`);
        } catch {
          emailWarning = "Email delivery couldn't verify — send WhatsApp screenshot right away.";
        }
      } else if (!finalEmailSent && !data.emailConfigured) {
        emailWarning = "WhatsApp par payment screenshot bhejkar Boss confirmation lein.";
      }

      setDiscountFormOpen(false);
      setDiscountReceipt({
        bookingId: data.bookingId,
        agreedTotalText: budgetDisplayText,
        advanceText: advanceDisplayText,
        advanceInr: advanceInrVal,
        clientName: dName.trim(),
        clientWhatsapp: dWhatsapp.trim(),
        brief: briefText,
        emailWarning,
      });
    } catch (err) {
      setDError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setDSubmitting(false);
    }
  };

  const quickChips =
    region === "IN"
      ? ["3D website price?", "Mera business website banwana hai", "Advance payment policy?"]
      : ["3D landing page cost?", "Best package for my business?", "Advance policy?"];

  return (
    <>
      <div className="fixed bottom-5 right-5 z-50">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              className="apple-glass mb-3 flex w-[352px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <div className="flex items-center gap-2">
                  <img
                    src="/logo-mark.png"
                    alt=""
                    width={18}
                    height={18}
                    className="h-4.5 w-4.5 rounded object-contain"
                  />
                  <span className="text-xs font-semibold tracking-wider text-white">
                    AYUUCODE AI CONCIERGE
                  </span>
                  <span
                    title={`Mode: ${aiSource}`}
                    className={`h-2 w-2 rounded-full ${
                      aiSource === "gemini" || aiSource === "jarvis"
                        ? "bg-[#30d158] shadow-[0_0_8px_#30d158]"
                        : "bg-[#2997ff] shadow-[0_0_8px_#2997ff]"
                    }`}
                  />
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

              <div
                ref={listRef}
                className="max-h-72 space-y-2.5 overflow-y-auto px-4 py-3 text-xs leading-relaxed"
              >
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl px-3.5 py-2.5 ${
                      m.role === "user"
                        ? "ml-8 border border-[#2997ff]/30 bg-[#2997ff]/20 text-white"
                        : "mr-5 border border-white/10 bg-white/5 text-zinc-200"
                    }`}
                  >
                    {m.text}
                  </div>
                ))}
                {thinking && (
                  <div className="mr-10 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-zinc-400">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2997ff]" />
                    <span>Thinking...</span>
                  </div>
                )}
              </div>

              {/* Special Discount Request Button — STRICTLY hidden until AI negotiation unlocks it! */}
              {negState.discountUnlocked && (
                <div className="px-4 pb-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDiscountFormOpen(true);
                      setOpen(false);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2997ff] to-[#30d158] px-4 py-2.5 text-xs font-bold text-black shadow-[0_0_24px_rgba(48,209,88,0.35)] transition hover:brightness-105"
                  >
                    <Tag className="h-3.5 w-3.5" />
                    <span>
                      {region === "IN"
                        ? `Open Special ${budgetDisplayText} Discount Form →`
                        : `Open Special ${budgetDisplayText} Request Form →`}
                    </span>
                  </button>
                </div>
              )}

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
                  placeholder={
                    negState.stage === "awaiting_budget"
                      ? region === "IN"
                        ? "Apna budget likho (e.g. 50)..."
                        : "Enter your budget..."
                      : region === "IN"
                      ? "Website ya price poochhein..."
                      : "Ask about websites or pricing..."
                  }
                  className="w-full bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={thinking}
                  aria-label="Send message"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2997ff] text-white transition hover:bg-[#3b82f6] disabled:opacity-50"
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

      {/* SEPARATE SECOND FORM: Special AI-Unlocked Budget Discount Form */}
      <AnimatePresence>
        {discountFormOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 16 }}
              className="apple-glass max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#30d158]/40 bg-[#30d158]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#4ade80]">
                    <Sparkles className="h-3 w-3" />
                    AI BUDGET EXCEPTION · BOSS APPROVAL
                  </span>
                  <h3 className="mt-2 text-lg font-semibold text-white">
                    {region === "IN" ? "Special Discount Request Form" : "Custom Discount Request"}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDiscountFormOpen(false)}
                  className="rounded-full p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#2997ff]/30 bg-[#2997ff]/10 px-4 py-3 text-xs">
                <div>
                  <div className="text-zinc-400">Agreed Budget</div>
                  <div className="text-base font-bold text-white">{budgetDisplayText}</div>
                </div>
                <div className="text-right">
                  <div className="text-zinc-400">Custom 40% Advance QR</div>
                  <div className="text-base font-bold text-[#4ade80]">{advanceDisplayText}</div>
                </div>
              </div>

              <form onSubmit={submitDiscountRequest} className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Poora Naam *</label>
                  <input
                    type="text"
                    required
                    value={dName}
                    onChange={(e) => setDName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#2997ff] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">Email *</label>
                  <input
                    type="email"
                    required
                    value={dEmail}
                    onChange={(e) => setDEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#2997ff] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-xs text-zinc-300">WhatsApp *</label>
                    <input
                      type="tel"
                      required
                      value={dWhatsapp}
                      onChange={(e) => setDWhatsapp(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#2997ff] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-zinc-300">Deadline</label>
                    <input
                      type="text"
                      value={dDeadline}
                      onChange={(e) => setDDeadline(e.target.value)}
                      placeholder="Flexible"
                      className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#2997ff] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-300">
                    Website Requirements *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={dBrief}
                    onChange={(e) => setDBrief(e.target.value)}
                    placeholder="Batayein aapko kaisi website chahiye..."
                    className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#2997ff] focus:outline-none"
                  />
                </div>

                {dError && (
                  <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                    {dError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={dSubmitting}
                  className="w-full rounded-full bg-gradient-to-r from-[#2997ff] to-[#30d158] py-3 text-xs font-bold text-black shadow-lg transition hover:brightness-105 disabled:opacity-60"
                >
                  {dSubmitting
                    ? "Generating Custom QR..."
                    : `Submit Discount Request & Generate ${advanceDisplayText} QR →`}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Proportional Dynamic Advance Payment QR Modal */}
      <AnimatePresence>
        {discountReceipt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 16 }}
              className="apple-glass max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl p-6"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-[10px] text-[#4ade80]">
                    DISCOUNT REQUEST LOGGED · {discountReceipt.bookingId}
                  </div>
                  <h3 className="mt-1 text-lg font-semibold text-white">
                    Pay {discountReceipt.advanceText} Advance ({discountReceipt.agreedTotalText} Deal)
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDiscountReceipt(null)}
                  className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex items-start gap-2 rounded-2xl border border-[#2997ff]/35 bg-[#2997ff]/10 px-3.5 py-2.5 text-xs text-[#dbeafe]">
                <Camera className="mt-0.5 h-4 w-4 shrink-0 text-[#60a5fa]" />
                <span>
                  Aapke negotiated budget ({discountReceipt.agreedTotalText}) ke hisab se{" "}
                  <strong>{discountReceipt.advanceText}</strong> advance ka custom QR ready hai! Pay karke
                  screenshot WhatsApp par bhejein — Boss approval ke saath kaam start hoga.
                </span>
              </div>

              <div className="mt-4">
                <UpiQrCard
                  region={region}
                  upiId={studioConfig.brand.upiId}
                  paypalLink={studioConfig.brand.paypalLink}
                  payeeName={studioConfig.brand.name}
                  amountInr={discountReceipt.advanceInr}
                  amountText={discountReceipt.advanceText}
                  bookingId={discountReceipt.bookingId}
                />
              </div>

              {discountReceipt.emailWarning && (
                <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                  {discountReceipt.emailWarning}
                </div>
              )}

              {(() => {
                const waDigits = studioConfig.brand.whatsappNumber.replace(/[^0-9]/g, "");
                const lines = [
                  `Hi AyuuCode Studio! AI Concierge se negotiated Discount Request bhej raha hoon:`,
                  `Booking ID: ${discountReceipt.bookingId}`,
                  `Name: ${discountReceipt.clientName}`,
                  `Agreed Budget: ${discountReceipt.agreedTotalText} | Advance Paid: ${discountReceipt.advanceText}`,
                  `Mobile: ${discountReceipt.clientWhatsapp}`,
                ].join("\n");
                const waHref = waDigits
                  ? `https://wa.me/${waDigits}?text=${encodeURIComponent(lines)}`
                  : `https://wa.me/?text=${encodeURIComponent(lines)}`;

                return (
                  <div className="mt-4 space-y-2">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-xs font-semibold text-black transition hover:brightness-105"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>WhatsApp Par Screenshot Bhejo</span>
                    </a>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(lines);
                            setCopiedReceipt(true);
                          } catch {
                            setCopiedReceipt(false);
                          }
                        }}
                        className="flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 py-2.5 text-xs text-white"
                      >
                        {copiedReceipt ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copiedReceipt ? "Copied" : "Copy Details"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDiscountReceipt(null)}
                        className="rounded-full bg-white py-2.5 text-xs font-semibold text-black"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
