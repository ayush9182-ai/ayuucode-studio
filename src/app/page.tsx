"use client";

import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Globe,
  Layers,
  Lock,
  MessageCircle,
  ShieldCheck,
  Zap,
} from "lucide-react";
import {
  formatStudioCurrency,
  RegionCode,
  studioConfig,
  StudioTemplate,
} from "@/config/studio";
import TiltGlassCard from "@/components/TiltGlassCard";
import StudioConcierge from "@/components/StudioConcierge";
import UpiQrCard from "@/components/UpiQrCard";
import InteractiveTemplates from "@/components/InteractiveTemplates";
import type { Hero3DMode } from "@/components/HeroCanvas";
import type { ShowcaseSceneId } from "@/components/SpatialLabCanvas";

const HeroCanvas = dynamic(() => import("@/components/HeroCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-56 w-56 animate-pulse rounded-full border border-white/10 bg-[#2997ff]/10 blur-xl" />
    </div>
  ),
});

const SpatialLabCanvas = dynamic(() => import("@/components/SpatialLabCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-44 w-44 animate-pulse rounded-full border border-white/10 bg-white/5 blur-lg" />
    </div>
  ),
});

interface BookingConfirmation {
  bookingId: string;
  clientName: string;
  clientWhatsapp: string;
  advanceInr: number;
  advanceAmountText: string;
  totalAmountText: string;
  serviceTitle: string;
  emailSent: boolean;
  emailWarning?: string;
  jarvisNotified: boolean;
  region: RegionCode;
}

export default function StudioLandingPage() {
  const [region, setRegion] = useState<RegionCode>("IN");
  const [heroMode, setHeroMode] = useState<Hero3DMode>("core");
  const [activeShowcaseId, setActiveShowcaseId] = useState<ShowcaseSceneId>("kronos-audio");
  const [selectedServiceId, setSelectedServiceId] = useState<string>(studioConfig.services[0].id);
  const [selectedAddons, setSelectedAddons] = useState<string[]>(["addon-seo"]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Booking form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [deadline, setDeadline] = useState("");
  const [brief, setBrief] = useState("");
  const [companyTrap, setCompanyTrap] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  // Auto-detect India vs Global client on first paint without blocking SSR
  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      const lang = (navigator.language || "").toLowerCase();
      const isIndia = tz.includes("Kolkata") || tz.includes("Calcutta") || lang.endsWith("-in") || lang.startsWith("hi");
      setRegion(isIndia ? "IN" : "GLOBAL");
    } catch {
      setRegion("IN");
    }
  }, []);

  const activeService = useMemo(
    () => studioConfig.services.find((s) => s.id === selectedServiceId) || studioConfig.services[0],
    [selectedServiceId]
  );

  const activeAddonsList = useMemo(
    () => studioConfig.addons.filter((a) => selectedAddons.includes(a.id)),
    [selectedAddons]
  );

  const estimate = useMemo(() => {
    const baseInr = activeService.priceInr;
    const baseUsd = activeService.priceUsd;
    const addonInr = activeAddonsList.reduce((acc, a) => acc + a.priceInr, 0);
    const addonUsd = activeAddonsList.reduce((acc, a) => acc + a.priceUsd, 0);
    const totalInr = baseInr + addonInr;
    const totalUsd = baseUsd + addonUsd;
    const advanceInr = Math.round((totalInr * studioConfig.advancePolicy.advancePercent) / 100);
    const advanceUsd = Math.round((totalUsd * studioConfig.advancePolicy.advancePercent) / 100);
    const totalDays = Math.max(
      1,
      activeService.baseDays + activeAddonsList.reduce((acc, a) => acc + a.extraDays, 0)
    );
    return {
      totalInr,
      totalUsd,
      advanceInr,
      advanceUsd,
      totalDays,
      formattedTotal: formatStudioCurrency(totalInr, totalUsd, region),
      formattedAdvance: formatStudioCurrency(advanceInr, advanceUsd, region),
    };
  }, [activeService, activeAddonsList, region]);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const scrollToSection = (id: string, serviceId?: string) => {
    if (serviceId) setSelectedServiceId(serviceId);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (name.trim().length < 2 || !email.includes("@") || whatsapp.trim().length < 6) {
      setErrorMsg(
        region === "IN"
          ? "Kripya apna valid Name, Email aur WhatsApp/Phone number fill karein."
          : "Please enter a valid Name, Email, and WhatsApp/Phone number."
      );
      return;
    }

    setSubmitting(true);
    try {
      const addonsLabels = activeAddonsList.map((a) => a.label[region]);
      const deadlineText = deadline.trim() || `${estimate.totalDays} days target`;
      const briefText = brief.trim() || "Custom Studio Build";

      // Submit honest UNPAID Slot Request (owner confirms only after real WhatsApp payment screenshot)
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          whatsapp: whatsapp.trim(),
          serviceId: activeService.id,
          serviceTitle: activeService.title[region],
          addons: addonsLabels,
          region,
          estimatedAmount: estimate.formattedTotal,
          estimatedInr: estimate.totalInr,
          estimatedUsd: estimate.totalUsd,
          advanceAmount: estimate.formattedAdvance,
          timelineDays: estimate.totalDays,
          deadline: deadlineText,
          brief: briefText,
          companyWebsite: companyTrap,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Unable to submit request right now.");
      }

      let finalEmailSent = Boolean(data.emailSent);
      let emailWarning = "";

      if (!finalEmailSent && data.clientSubmitKey) {
        try {
          const wRes = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              access_key: data.clientSubmitKey,
              subject: `[AyuuCode Studio] UNPAID Request ${data.bookingId} — ${name.trim()} (${estimate.formattedTotal})`,
              from_name: "AyuuCode Studio Slot Requests",
              replyto: email.trim(),
              booking_id: data.bookingId,
              payment_status: "UNPAID REQUEST — Confirm only after real WhatsApp payment screenshot",
              advance_due: estimate.formattedAdvance,
              name: name.trim(),
              email: email.trim(),
              whatsapp: whatsapp.trim(),
              region,
              service: activeService.title[region],
              addons: addonsLabels.join(", ") || "None",
              estimated_budget: estimate.formattedTotal,
              deadline: deadlineText,
              message: `[UNPAID ENQUIRY - Advance due: ${estimate.formattedAdvance}]\n${briefText}`,
            }),
          });
          const wData = await wRes.json().catch(() => ({}));
          if (wRes.ok && wData?.success) {
            finalEmailSent = true;
          } else {
            emailWarning = String(wData?.message || `Email service status ${wRes.status}`);
          }
        } catch {
          emailWarning = "Direct email dispatch failed — please send screenshot on WhatsApp.";
        }
      } else if (!finalEmailSent && !data.emailConfigured) {
        emailWarning = "Web3Forms key not configured yet — please send receipt screenshot on WhatsApp.";
      }

      setCopiedReceipt(false);
      setConfirmation({
        bookingId: data.bookingId,
        clientName: name.trim(),
        clientWhatsapp: whatsapp.trim(),
        advanceInr: estimate.advanceInr,
        advanceAmountText: estimate.formattedAdvance,
        totalAmountText: estimate.formattedTotal,
        serviceTitle: activeService.title[region],
        emailSent: finalEmailSent,
        emailWarning: emailWarning || undefined,
        jarvisNotified: Boolean(data.jarvisNotified),
        region,
      });
      setName("");
      setEmail("");
      setWhatsapp("");
      setBrief("");
      setDeadline("");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Request submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#050507] bg-studio-radial text-[#f5f5f7]">
      {/* Subtle spatial perspective backdrop grid */}
      <div aria-hidden="true" className="spatial-grid pointer-events-none fixed inset-0 z-0" />
      {/* Sticky Apple Frosted Navbar */}
      <header className="apple-glass-nav sticky top-0 z-40">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <a href="#top" className="flex items-center gap-3 text-sm font-semibold tracking-tight text-white">
            <img
              src="/logo-mark.png"
              alt="AyuuCode Studio logo"
              width={42}
              height={42}
              className="h-10 w-10 rounded-xl border border-white/15 bg-black object-contain"
            />
            <span>{studioConfig.brand.name}</span>
          </a>

          <nav className="hidden items-center gap-7 text-xs font-medium text-zinc-400 md:flex">
            <a href="#work" className="transition hover:text-white">Work</a>
            <a href="#templates" className="transition hover:text-white">Templates</a>
            <a href="#services" className="transition hover:text-white">Services</a>
            <a href="#estimator" className="transition hover:text-white">Estimator</a>
            <a href="#process" className="transition hover:text-white">Process</a>
            <a href="#book" className="transition hover:text-white">Book</a>
          </nav>

          {/* IN / GLOBAL pill toggle */}
          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Region and currency switcher"
              className="flex items-center rounded-full border border-white/10 bg-white/[0.04] p-0.5 text-[11px] font-medium"
            >
              <button
                type="button"
                onClick={() => setRegion("IN")}
                className={`rounded-full px-3 py-1 transition ${
                  region === "IN"
                    ? "bg-white text-black shadow-sm"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                IN (₹)
              </button>
              <button
                type="button"
                onClick={() => setRegion("GLOBAL")}
                className={`flex items-center gap-1 rounded-full px-3 py-1 transition ${
                  region === "GLOBAL"
                    ? "bg-white text-black shadow-sm"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Globe className="h-3 w-3" />
                GLOBAL ($)
              </button>
            </div>
          </div>
        </div>
      </header>

      <main id="top" className="relative z-10 mx-auto max-w-6xl px-4 pb-28 sm:px-6">
        {/* HERO SECTION */}
        <section className="grid min-h-[78vh] grid-cols-1 items-center gap-10 py-14 lg:grid-cols-12 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6 lg:col-span-7"
          >
            <div className="flex flex-wrap items-center gap-4">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-black px-3.5 py-2 shadow-[0_0_30px_rgba(41,151,255,0.16)]">
                <img
                  src="/logo-full.png"
                  alt="AyuuCode Studio"
                  width={150}
                  height={110}
                  className="h-16 w-auto object-contain sm:h-20"
                />
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs text-zinc-300">
                <span className="h-2 w-2 rounded-full bg-[#30d158] shadow-[0_0_10px_#30d158]" />
                <span>{studioConfig.brand.availabilityBadge[region]}</span>
              </div>
            </div>

            <div className="space-y-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#2997ff]">
                {studioConfig.copy.heroEyebrow[region]}
              </p>
              <h1 className="titanium-text text-4xl font-semibold tracking-tight leading-[1.06] sm:text-6xl">
                {studioConfig.copy.heroTitle[region]}
              </h1>
              <p className="max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
                {studioConfig.copy.heroSubtitle[region]}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection("book")}
                className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-black transition duration-200 hover:scale-[1.02] hover:bg-zinc-200"
              >
                <span>{studioConfig.copy.ctaPrimary[region]}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("estimator")}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-medium text-white backdrop-blur-xl transition hover:border-white/30 hover:bg-white/[0.08]"
              >
                <span>{studioConfig.copy.ctaSecondary[region]}</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6 text-xs text-zinc-400 sm:max-w-md">
              <div>
                <div className="font-mono text-base font-semibold text-white">60fps</div>
                <div>Adaptive WebGL</div>
              </div>
              <div>
                <div className="font-mono text-base font-semibold text-white">48h</div>
                <div>First Live Preview</div>
              </div>
              <div>
                <div className="font-mono text-base font-semibold text-white">2x</div>
                <div>Dedicated Revisions</div>
              </div>
            </div>
          </motion.div>

          {/* 3D Interactive Monolith Canvas */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="relative h-[400px] sm:h-[480px] lg:col-span-5 lg:h-[540px]"
          >
            <div className="apple-glass relative h-full w-full overflow-hidden rounded-[2rem]">
              <div className="pointer-events-none absolute left-5 top-4 z-10 flex items-center gap-2 font-mono text-[10px] tracking-widest text-zinc-400">
                <img src="/logo-mark.png" alt="" width={16} height={16} className="h-4 w-4 rounded object-contain" />
                <span>SPATIAL CORE · DRAG 360° OR SCROLL</span>
              </div>
              <HeroCanvas mode={heroMode} />
              <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 bg-black/60 p-1 backdrop-blur-xl">
                {(
                  [
                    { id: "core", label: "Prism" },
                    { id: "gyro", label: "Gyro" },
                    { id: "warp", label: "Warp" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setHeroMode(m.id)}
                    className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                      heroMode === m.id
                        ? "bg-white text-black shadow-sm"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </section>

        {/* SELECTED WORK SHOWCASE + INTERACTIVE 3D HOLO-DECK */}
        <section id="work" className="scroll-mt-24 py-16">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#2997ff]">
                LIVE 3D SPATIAL DECK
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                {region === "IN" ? "Signature 3D Studio Builds" : "Selected 3D Studio Craft"}
              </h2>
            </div>
            <p className="max-w-md text-sm text-zinc-400">
              {region === "IN"
                ? "Neeche kisi bhi project par click karo aur right side par uska live 3D model 360° ghumaa kar feel karo."
                : "Select any showcase build to inspect and rotate its real-time Three.js centerpiece."}
            </p>
          </div>

          {/* Live 3D Sandbox Deck */}
          {(() => {
            const activeProj =
              studioConfig.showcase.find((s) => s.id === activeShowcaseId) ||
              studioConfig.showcase[0];
            return (
              <div className="apple-glass mb-8 grid overflow-hidden rounded-[2rem] lg:grid-cols-12">
                <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-5">
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-400">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: activeProj.accentHex,
                          boxShadow: `0 0 12px ${activeProj.accentHex}`,
                        }}
                      />
                      <span>{activeProj.category}</span>
                    </div>
                    <h3 className="mt-3 text-2xl font-semibold text-white">{activeProj.title}</h3>
                    <p className="mt-2 text-sm text-zinc-300">{activeProj.subtitle[region]}</p>
                    <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                      {activeProj.summary[region]}
                    </p>
                  </div>
                  <div className="space-y-3 border-t border-white/10 pt-4">
                    <div className="font-mono text-xs text-[#60a5fa]">
                      {activeProj.metrics[region]}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {studioConfig.showcase.map((proj) => (
                        <button
                          key={proj.id}
                          type="button"
                          onClick={() => setActiveShowcaseId(proj.id as ShowcaseSceneId)}
                          className={`rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                            proj.id === activeProj.id
                              ? "border-white bg-white text-black"
                              : "border-white/15 bg-white/[0.04] text-zinc-300 hover:border-white/30"
                          }`}
                        >
                          {proj.title.split(" ")[0]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="relative h-[300px] border-t border-white/10 bg-black/30 sm:h-[360px] lg:col-span-7 lg:border-l lg:border-t-0">
                  <div className="pointer-events-none absolute right-5 top-4 z-10 font-mono text-[10px] tracking-widest text-zinc-400">
                    INTERACTIVE WEBGL · DRAG TO ORBIT
                  </div>
                  <SpatialLabCanvas
                    sceneId={activeProj.id as ShowcaseSceneId}
                    accentHex={activeProj.accentHex}
                  />
                </div>
              </div>
            );
          })()}

          <div className="grid gap-6 md:grid-cols-3">
            {studioConfig.showcase.map((proj, idx) => {
              const isSelected = proj.id === activeShowcaseId;
              return (
                <motion.div
                  key={proj.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.08, duration: 0.5 }}
                >
                  <TiltGlassCard
                    onClick={() => setActiveShowcaseId(proj.id as ShowcaseSceneId)}
                    className={`h-full cursor-pointer p-6 transition ${
                      isSelected ? "ring-1 ring-[#2997ff]/70" : ""
                    }`}
                  >
                    <div className="flex h-full flex-col justify-between gap-6">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                            {proj.category}
                          </span>
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: proj.accentHex, boxShadow: `0 0 12px ${proj.accentHex}` }}
                          />
                        </div>
                        <h3 className="mt-4 text-xl font-semibold text-white">{proj.title}</h3>
                        <p className="mt-2 text-sm text-zinc-300">{proj.subtitle[region]}</p>
                        <p className="mt-3 text-xs leading-relaxed text-zinc-400">{proj.summary[region]}</p>
                      </div>

                      <div className="space-y-4 border-t border-white/10 pt-4">
                        <div className="font-mono text-xs text-[#2997ff]">{proj.metrics[region]}</div>
                        <div className="flex flex-wrap gap-1.5">
                          {proj.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-zinc-300"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </TiltGlassCard>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* INTERACTIVE LIVE TEMPLATES SANDBOX */}
        <InteractiveTemplates
          region={region}
          onSelectTemplate={(tpl: StudioTemplate) => {
            setSelectedServiceId(tpl.serviceId);
            setBrief((prev) =>
              prev.trim()
                ? prev
                : `Selected template: ${tpl.title}`
            );
            scrollToSection("book", tpl.serviceId);
          }}
        />

        {/* SERVICES & INTERACTIVE TIERS */}
        <section id="services" className="scroll-mt-24 py-16">
          <div className="mb-10">
            <p className="font-mono text-xs uppercase tracking-widest text-[#2997ff]">
              CAPABILITIES & PRICING
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {region === "IN" ? "Transparent Studio Packages" : "Engineering & Design Tiers"}
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {studioConfig.services.map((svc) => {
              const isSelected = svc.id === selectedServiceId;
              return (
                <TiltGlassCard
                  key={svc.id}
                  onClick={() => scrollToSection("estimator", svc.id)}
                  className={`cursor-pointer p-7 transition ${
                    isSelected ? "ring-1 ring-[#2997ff]/70" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="inline-block rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[10px] tracking-widest text-[#2997ff]">
                        {svc.badge[region]}
                      </span>
                      <h3 className="mt-3 text-xl font-semibold text-white">{svc.title[region]}</h3>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-2xl font-semibold text-white">
                        {formatStudioCurrency(svc.priceInr, svc.priceUsd, region)}
                      </div>
                      <div className="mt-0.5 flex items-center justify-end gap-1 font-mono text-[11px] text-zinc-400">
                        <Clock className="h-3 w-3" />
                        <span>~{svc.baseDays} days</span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-zinc-400">{svc.tagline[region]}</p>

                  <ul className="mt-5 space-y-2 border-t border-white/10 pt-4 text-xs text-zinc-300">
                    {svc.deliverables[region].map((item) => (
                      <li key={item} className="flex items-center gap-2.5">
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#30d158]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </TiltGlassCard>
              );
            })}
          </div>
        </section>

        {/* LIVE SCOPE ESTIMATOR + ADVANCE POLICY */}
        <section id="estimator" className="scroll-mt-24 py-16">
          <div className="apple-glass rounded-[2rem] p-6 sm:p-10">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-[#2997ff]">
                    LIVE ESTIMATOR
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
                    {studioConfig.copy.estimatorTitle[region]}
                  </h2>
                  <p className="mt-2 text-sm text-zinc-400">
                    {studioConfig.copy.estimatorSubtitle[region]}
                  </p>
                </div>

                {/* Base Service Selector */}
                <div>
                  <label className="mb-2.5 block font-mono text-xs uppercase tracking-wider text-zinc-400">
                    1. Base Architecture
                  </label>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {studioConfig.services.map((svc) => (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => setSelectedServiceId(svc.id)}
                        className={`rounded-2xl border p-3.5 text-left transition ${
                          selectedServiceId === svc.id
                            ? "border-[#2997ff] bg-[#2997ff]/15 text-white"
                            : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25"
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span>{svc.title[region]}</span>
                        </div>
                        <div className="mt-1 font-mono text-xs text-zinc-400">
                          {formatStudioCurrency(svc.priceInr, svc.priceUsd, region)} · {svc.baseDays}d
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Add-ons */}
                <div>
                  <label className="mb-2.5 block font-mono text-xs uppercase tracking-wider text-zinc-400">
                    2. Enhancements & Add-ons
                  </label>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {studioConfig.addons.map((addon) => {
                      const active = selectedAddons.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon.id)}
                          className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                            active
                              ? "border-[#30d158]/70 bg-[#30d158]/10 text-white"
                              : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25"
                          }`}
                        >
                          <div>
                            <div className="text-xs font-semibold">{addon.label[region]}</div>
                            <div className="mt-1 text-[11px] text-zinc-400">
                              {addon.description[region]}
                            </div>
                          </div>
                          <div className="shrink-0 font-mono text-xs text-[#60a5fa]">
                            +{formatStudioCurrency(addon.priceInr, addon.priceUsd, region)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Live Calculation + Transparent Advance Policy */}
              <div className="flex flex-col justify-between gap-6 rounded-3xl border border-white/10 bg-black/40 p-6 lg:col-span-5">
                <div>
                  <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
                    <span>ESTIMATED INVESTMENT</span>
                    <span className="rounded-full bg-[#2997ff]/15 px-2.5 py-0.5 text-[#60a5fa]">
                      {region === "IN" ? "INR (₹)" : "USD ($)"}
                    </span>
                  </div>
                  <div className="mt-3 font-mono text-4xl font-semibold tracking-tight text-white">
                    {estimate.formattedTotal}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-3 font-mono text-xs text-zinc-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#2997ff]" />
                      Timeline: ~{estimate.totalDays} days
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#30d158]">
                      <Zap className="h-3.5 w-3.5" />
                      {studioConfig.advancePolicy.advancePercent}% Advance: {estimate.formattedAdvance}
                    </span>
                  </div>

                  {/* Advance Payment & Revision Policy */}
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      <ShieldCheck className="h-4 w-4 text-[#30d158]" />
                      <span>{studioConfig.advancePolicy.title[region]}</span>
                    </div>
                    <ul className="mt-3 space-y-2 text-xs leading-relaxed text-zinc-400">
                      {studioConfig.advancePolicy.milestones[region].map((line) => (
                        <li key={line} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-[11px] text-zinc-300">
                      {studioConfig.advancePolicy.paymentLabel[region]}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => scrollToSection("book")}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
                >
                  <span>
                    {region === "IN"
                      ? `Continue With ${estimate.formattedTotal}`
                      : `Lock Scope (${estimate.formattedTotal})`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* PROCESS SECTION */}
        <section id="process" className="scroll-mt-24 py-16">
          <div className="mb-10">
            <p className="font-mono text-xs uppercase tracking-widest text-[#2997ff]">
              4-STEP WORKFLOW
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">
              {region === "IN" ? "Zero-Friction Delivery Pipeline" : "How Every Commission Ships"}
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {studioConfig.process.map((st) => (
              <div key={st.step} className="apple-glass rounded-3xl p-6">
                <div className="font-mono text-xs text-[#2997ff]">STEP {st.step}</div>
                <h3 className="mt-3 text-lg font-semibold text-white">{st.title[region]}</h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">{st.desc[region]}</p>
              </div>
            ))}
          </div>
        </section>

        {/* BOOKING FORM + SECURE BRIDGE */}
        <section id="book" className="scroll-mt-24 py-16">
          <div className="apple-glass rounded-[2rem] p-6 sm:p-10">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-[#2997ff]">
                  <Layers className="h-3.5 w-3.5" />
                  <span>SLOT RESERVATION</span>
                </div>
                <h2 className="text-3xl font-semibold tracking-tight text-white">
                  {region === "IN" ? "Apna Project Book Karo" : "Reserve Your Studio Build"}
                </h2>
                <p className="text-sm leading-relaxed text-zinc-400">
                  {region === "IN"
                    ? "Submit karte hi email confirmation + humare studio desk par instant ping jaata hai. Payment sirf slot lock confirmation par."
                    : "Submitting sends an instant reference receipt and project brief directly to Ayush with clear milestone instructions."}
                </p>

                <div className="rounded-3xl border border-white/10 bg-black/40 p-5 text-xs text-zinc-300">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                    Selected Configuration
                  </div>
                  <div className="mt-2 text-sm font-semibold text-white">
                    {activeService.title[region]}
                  </div>
                  <div className="mt-1 text-zinc-400">
                    {activeAddonsList.length
                      ? activeAddonsList.map((a) => a.label[region]).join(" + ")
                      : region === "IN"
                      ? "Koi extra add-on nahi"
                      : "Base package"}
                  </div>
                  <div className="mt-3 flex items-baseline justify-between border-t border-white/10 pt-3 font-mono">
                    <span className="text-zinc-400">Total ({estimate.totalDays}d):</span>
                    <span className="text-lg font-semibold text-white">{estimate.formattedTotal}</span>
                  </div>
                  <div className="mt-1 flex items-baseline justify-between font-mono text-[#30d158]">
                    <span>Booking Advance ({studioConfig.advancePolicy.advancePercent}%):</span>
                    <span>{estimate.formattedAdvance}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                  <Lock className="h-3.5 w-3.5" />
                  <span>
                    Verified email delivery + encrypted studio sync. Zero spam guarantee.
                  </span>
                </div>
              </div>

              <form onSubmit={handleSubmitBooking} className="space-y-4 lg:col-span-7">
                {/* Invisible honeypot */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={companyTrap}
                  onChange={(e) => setCompanyTrap(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                      {region === "IN" ? "Poora Naam *" : "Full Name *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Rohan Sharma"
                      className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-zinc-500 transition focus:border-[#2997ff] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rohan@company.com"
                      className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-zinc-500 transition focus:border-[#2997ff] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                      WhatsApp / Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder={region === "IN" ? "+91 98XXXXXXXX" : "+1 415 555 0199"}
                      className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-zinc-500 transition focus:border-[#2997ff] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                      {region === "IN" ? "Target Launch Date / Deadline" : "Preferred Target Date"}
                    </label>
                    <input
                      type="text"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      placeholder={region === "IN" ? "e.g. 28 Dec ya Next Week" : "e.g. Next Friday"}
                      className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-zinc-500 transition focus:border-[#2997ff] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    {region === "IN" ? "Project Idea & Reference Links" : "Project Brief & Goals"}
                  </label>
                  <textarea
                    rows={4}
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    placeholder={
                      region === "IN"
                        ? "Batayein aapko kis tarah ki website, 3D scene ya AI workflow chahiye..."
                        : "Share your vision, pages needed, inspiration links, or interactive goals..."
                    }
                    className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-zinc-500 transition focus:border-[#2997ff] focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2997ff] py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_rgba(41,151,255,0.35)] transition hover:bg-[#3b82f6] disabled:opacity-60"
                >
                  <span>
                    {submitting
                      ? region === "IN"
                        ? "Request & QR Ban Raha Hai..."
                        : "Generating Request & QR..."
                      : region === "IN"
                      ? `Request Slot & Pay ${estimate.formattedAdvance}`
                      : `Request Slot & Pay ${estimate.formattedAdvance}`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* FAQ ACCORDION */}
        <section className="py-12">
          <h2 className="mb-6 text-2xl font-semibold text-white">
            {region === "IN" ? "Aksar Poochhe Jaane Wale Sawal" : "Frequently Asked Questions"}
          </h2>
          <div className="space-y-3">
            {studioConfig.faqs.map((f, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="apple-glass overflow-hidden rounded-2xl">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium text-white"
                  >
                    <span>{f.q[region]}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="border-t border-white/10 px-5 py-4 text-xs leading-relaxed text-zinc-400"
                      >
                        {f.a[region]}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-white/10 py-10 text-xs text-zinc-500">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-3.5">
            <img
              src="/logo-full.png"
              alt="AyuuCode Studio"
              width={88}
              height={64}
              className="h-14 w-auto rounded-xl border border-white/10 bg-black p-1 object-contain"
            />
            <span>
              © {new Date().getFullYear()} {studioConfig.brand.name} · {studioConfig.brand.location}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 font-mono">
            <a
              href={`mailto:${studioConfig.brand.email}`}
              className="transition hover:text-white"
            >
              {studioConfig.brand.email}
            </a>
            <span>·</span>
            <a
              href={studioConfig.brand.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-white"
            >
              @{studioConfig.brand.instagramHandle}
            </a>
            <span>·</span>
            <span>UPI & Global Payments Verified After Slot Confirmation</span>
          </div>
        </div>
      </footer>

      {/* Scam-Proof Unpaid Request + QR + WhatsApp Screenshot Modal */}
      <AnimatePresence>
        {confirmation && (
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
              className="apple-glass max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl p-6 sm:p-7"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/logo-full.png"
                    alt="AyuuCode Studio"
                    width={64}
                    height={46}
                    className="h-11 w-auto rounded-xl border border-white/15 bg-black p-0.5 object-contain"
                  />
                  <div>
                    <div className="font-mono text-[11px] text-amber-400">
                      REQUEST SAVED · PAY TO LOCK SLOT
                    </div>
                    <h3 className="mt-0.5 text-lg font-semibold text-white">{confirmation.bookingId}</h3>
                  </div>
                </div>
                <span className="rounded-full border border-amber-400/40 bg-amber-400/15 px-2.5 py-0.5 font-mono text-[10px] text-amber-300">
                  UNPAID REQUEST
                </span>
              </div>

              {/* Honest Screenshot & Verification Notice */}
              <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#2997ff]/35 bg-[#2997ff]/10 px-3.5 py-3 text-xs leading-relaxed text-[#dbeafe]">
                <Camera className="mt-0.5 h-4 w-4 shrink-0 text-[#60a5fa]" />
                <span>
                  {confirmation.region === "IN"
                    ? `Aapki request save ho gayi hai, lekin slot abhi confirm nahi hai. Neeche QR scan karke ${confirmation.advanceAmountText} pay karein aur Payment Screenshot + is Receipt ka Screenshot WhatsApp par bhejein!`
                    : `Your request is logged (not locked yet). Pay ${confirmation.advanceAmountText} below and send your payment screenshot + this receipt on WhatsApp to confirm.`}
                </span>
              </div>

              {/* Scannable FamPay / UPI QR Code */}
              <div className="mt-4">
                <UpiQrCard
                  region={confirmation.region}
                  upiId={studioConfig.brand.upiId}
                  paypalLink={studioConfig.brand.paypalLink}
                  payeeName={studioConfig.brand.name}
                  amountInr={confirmation.advanceInr}
                  amountText={confirmation.advanceAmountText}
                  bookingId={confirmation.bookingId}
                />
              </div>

              {/* Compact Receipt Card */}
              <div className="mt-4 space-y-2 rounded-2xl border border-white/15 bg-black/55 p-4 font-mono text-xs text-zinc-200">
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-400">Booking ID:</span>
                  <span className="font-semibold text-white">{confirmation.bookingId}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-400">Service:</span>
                  <span className="text-right text-white">{confirmation.serviceTitle}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-400">Your Mobile:</span>
                  <span className="text-white">{confirmation.clientWhatsapp}</span>
                </div>
                {studioConfig.brand.whatsappNumber && (
                  <div className="flex justify-between gap-2">
                    <span className="text-zinc-400">Studio WhatsApp:</span>
                    <span className="text-[#30d158]">
                      +{studioConfig.brand.whatsappNumber.replace(/^\+/, "")}
                    </span>
                  </div>
                )}
                {confirmation.region === "IN" && (
                  <div className="flex justify-between gap-2">
                    <span className="text-zinc-400">UPI ID:</span>
                    <span className="font-semibold text-[#60a5fa]">
                      {studioConfig.brand.upiId || "WhatsApp par milega"}
                    </span>
                  </div>
                )}
                <div className="my-1 flex justify-between gap-2 border-t border-white/10 pt-2">
                  <span className="text-zinc-400">Total Scope:</span>
                  <span className="text-white">{confirmation.totalAmountText}</span>
                </div>
                <div className="flex justify-between gap-2 text-amber-300">
                  <span>Advance Due ({studioConfig.advancePolicy.advancePercent}%):</span>
                  <span className="font-semibold">{confirmation.advanceAmountText}</span>
                </div>
              </div>

              {confirmation.emailWarning && (
                <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                  {confirmation.emailWarning}
                </div>
              )}

              {(() => {
                const waDigits = studioConfig.brand.whatsappNumber.replace(/[^0-9]/g, "");
                const receiptLines = [
                  `Hi AyuuCode Studio! Advance payment ka screenshot bhej raha hoon slot verify karne ke liye:`,
                  `Booking ID: ${confirmation.bookingId}`,
                  `Name: ${confirmation.clientName}`,
                  `Service: ${confirmation.serviceTitle}`,
                  `Mobile: ${confirmation.clientWhatsapp}`,
                  `Advance Due: ${confirmation.advanceAmountText} / Total: ${confirmation.totalAmountText}`,
                  studioConfig.brand.upiId ? `UPI ID: ${studioConfig.brand.upiId}` : "",
                ]
                  .filter(Boolean)
                  .join("\n");
                const waHref = waDigits
                  ? `https://wa.me/${waDigits}?text=${encodeURIComponent(receiptLines)}`
                  : `https://wa.me/?text=${encodeURIComponent(receiptLines)}`;

                return (
                  <div className="mt-5 space-y-2.5">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-xs font-semibold text-black shadow-[0_0_25px_rgba(37,211,102,0.3)] transition hover:brightness-105"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>
                        {confirmation.region === "IN"
                          ? "WhatsApp Par Payment Screenshot Bhejo"
                          : "Send Payment Screenshot on WhatsApp"}
                      </span>
                    </a>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(receiptLines);
                            setCopiedReceipt(true);
                          } catch {
                            setCopiedReceipt(false);
                          }
                        }}
                        className="flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] py-2.5 text-xs font-medium text-white transition hover:bg-white/10"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>{copiedReceipt ? "Copied ✓" : "Copy Receipt"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmation(null)}
                        className="rounded-full bg-white py-2.5 text-xs font-semibold text-black transition hover:bg-zinc-200"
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

      <StudioConcierge
        region={region}
        onJumpToBooking={(svcId) => scrollToSection("book", svcId)}
      />
    </div>
  );
}
