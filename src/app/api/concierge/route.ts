import { NextRequest, NextResponse } from "next/server";
import { formatStudioCurrency, RegionCode, studioConfig } from "@/config/studio";

export interface NegotiationState {
  stage: "normal" | "awaiting_budget" | "effort_explained" | "discount_ready";
  statedBudgetInr: number | null;
  statedBudgetUsd: number | null;
  advanceInr: number | null;
  advanceUsd: number | null;
  pushbackCount: number;
  discountUnlocked: boolean;
}

interface ConciergeBody {
  messages?: Array<{ role: "user" | "assistant"; text: string }>;
  region?: RegionCode;
  state?: Partial<NegotiationState>;
}

const DEFAULT_STATE: NegotiationState = {
  stage: "normal",
  statedBudgetInr: null,
  statedBudgetUsd: null,
  advanceInr: null,
  advanceUsd: null,
  pushbackCount: 0,
  discountUnlocked: false,
};

function sanitizeState(raw?: Partial<NegotiationState>): NegotiationState {
  const stage = raw?.stage;
  return {
    stage:
      stage === "awaiting_budget" || stage === "effort_explained" || stage === "discount_ready"
        ? stage
        : "normal",
    statedBudgetInr: typeof raw?.statedBudgetInr === "number" ? raw.statedBudgetInr : null,
    statedBudgetUsd: typeof raw?.statedBudgetUsd === "number" ? raw.statedBudgetUsd : null,
    advanceInr: typeof raw?.advanceInr === "number" ? raw.advanceInr : null,
    advanceUsd: typeof raw?.advanceUsd === "number" ? raw.advanceUsd : null,
    pushbackCount: Number(raw?.pushbackCount || 0),
    discountUnlocked: Boolean(raw?.discountUnlocked),
  };
}

function parseBudgetNumber(text: string): number | null {
  const cleaned = text.replace(/,/g, "");
  const m = cleaned.match(/(?:₹|rs\.?|inr|\$|usd)?\s*(\d{1,5})(?:\s*(?:rupaye|rupees|rs|inr|bucks|\$|dollars|only|tak|mein|me|hai|h))?/i);
  if (!m) return null;
  const val = Number(m[1]);
  return Number.isFinite(val) && val > 0 ? val : null;
}

function isLowBudgetSignal(q: string): boolean {
  return /(kam|km\b|sasta|meheng|mahang|pais[ae]|paise|budget|discount|less|reduce|off|cheap|afford|nahi hai|nhi hai|itna nhi|itna nahi|thoda kam|kuch kam|rate kam|price kam|free|low cost|garib|student|costly|expensive|zyada|jyada|jada\b|adjust|negotiate|de paunga|de sakta)/i.test(
    q
  );
}

function isInsistenceSignal(q: string): boolean {
  return /(nahi|nhi|plz|please|pls|bas|itna hi|ho hi nahi|cannot|can't|cant|impossible|kar do|kardo|karo na|bana do|banado|maan jao|request|last|final|fixed|sirf|only|stretch nahi|itna hi de|de paunga|de sakta)/i.test(
    q
  );
}

function isOffTopic(q: string): boolean {
  return /(weather|mausam|cricket|ipl|kohli|modi|trump|prime minister|president|politics|election|joke|shayari|poem|math|integral|derivative|code in python|c\+\+|java program|recipe|khana|movie|song lyrics|gk question|capital of|who won|homework|exam)/i.test(
    q
  );
}

function buildStudioSystemPrompt(region: RegionCode): string {
  const svcList = studioConfig.services
    .map(
      (s) =>
        `- ${s.title[region]} (${formatStudioCurrency(s.priceInr, s.priceUsd, region)}, ${s.baseDays} days): ${s.tagline[region]}`
    )
    .join("\n");
  return `You are AyuuCode Studio's smart, polite AI Concierge ("Studio AI Help") embedded directly on the AyuuCode Studio website.
STRICT RULES:
1. ONLY discuss AyuuCode Studio: custom websites, Three.js 3D websites, pricing, timelines, technology (Next.js, Three.js, Framer Motion), advance policy (40% advance to lock slot, 30% preview approval, 30% final handover; 2 revisions + 14-day support), Instagram @${studioConfig.brand.instagramHandle}, email ${studioConfig.brand.email}, and submitting booking requirements.
2. NEVER answer off-topic questions (weather, coding homework, general knowledge, news, personal topics, or acting as a general ChatGPT/assistant). If off-topic, warmly decline and bring the conversation back to building their website at AyuuCode Studio.
3. Tone: Speak naturally in warm Hinglish when region is "IN" (and refer to yourself subtly as helpful studio assistant — "main madad kar sakti hoon"), or crisp executive English when region is "GLOBAL". Keep answers concise (2–4 sentences max), helpful, and human.
4. Services catalog (${region}):
${svcList}
If someone describes their business, wedding, birthday, gift, or 3D idea, recommend the exact matching package & explain why it fits and guide them smoothly to book.`;
}

function collectGeminiKeys(): string[] {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.GOOGLE_API_KEY,
    process.env.GOOGLE_AI_API_KEY,
    process.env.KEY_CHAT,
    ...(process.env.GEMINI_FALLBACK_KEYS || "").split(","),
  ];
  const out: string[] = [];
  for (const raw of candidates) {
    const clean = String(raw || "")
      .trim()
      .replace(/^["']|["']$/g, "")
      .trim();
    if (clean && clean !== "your_gemini_api_key_here" && !out.includes(clean)) {
      out.push(clean);
    }
  }
  return out;
}

async function queryExternalAI(
  messages: Array<{ role: "user" | "assistant"; text: string }>,
  region: RegionCode
): Promise<{ text: string | null; source: "jarvis" | "gemini" | "studio-rule"; debugReason: string }> {
  const sysPrompt = buildStudioSystemPrompt(region);
  const webhookUrl = (process.env.JARVIS_WEBHOOK_URL || "").trim();
  const bridgeSecret = (process.env.JARVIS_BRIDGE_SECRET || "").trim();
  const explicitConciergeUrl = (process.env.JARVIS_CONCIERGE_URL || "").trim();

  let jarvisConciergeUrl = explicitConciergeUrl;
  if (!jarvisConciergeUrl && webhookUrl && webhookUrl.startsWith("http")) {
    try {
      const parsed = new URL(webhookUrl);
      jarvisConciergeUrl = `${parsed.origin}/api/studio/concierge`;
    } catch {
      jarvisConciergeUrl = "";
    }
  }

  // 1. Optional live Jarvis Studio Concierge Bridge (strictly sandboxed via X-Studio-Secret)
  if (jarvisConciergeUrl && bridgeSecret) {
    try {
      const res = await fetch(jarvisConciergeUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Studio-Secret": bridgeSecret,
        },
        body: JSON.stringify({
          messages: messages.slice(-6),
          region,
          systemPrompt: sysPrompt,
        }),
        signal: AbortSignal.timeout(3500),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.ok && data?.answer) {
          return { text: String(data.answer).trim(), source: "jarvis", debugReason: "jarvis_ok" };
        }
      }
    } catch {
      // Gracefully fail over to cloud Gemini API when local PC/Jarvis tunnel is offline
    }
  }

  // 2. Server-side Gemini API with live multi-key + multi-model failover
  const geminiKeys = collectGeminiKeys();
  const models = [
    (process.env.GEMINI_MODEL || "").trim(),
    "gemini-flash-lite-latest",
    "gemini-3-flash-preview",
    "gemini-flash-latest",
  ].filter((v, idx, arr) => Boolean(v) && arr.indexOf(v) === idx);

  if (geminiKeys.length === 0) {
    return { text: null, source: "studio-rule", debugReason: "missing_gemini_key_in_env" };
  }

  const contents = messages.slice(-8).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.text }],
  }));

  let lastFail = "unknown_error";
  for (const modelName of models) {
    for (const apiKey of geminiKeys.slice(0, 4)) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            modelName
          )}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: sysPrompt }] },
              contents,
              generationConfig: { temperature: 0.48, maxOutputTokens: 280 },
            }),
            signal: AbortSignal.timeout(9500),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) return { text: String(text).trim(), source: "gemini", debugReason: `ok_${modelName}` };
          lastFail = `empty_${modelName}`;
        } else {
          lastFail = `http_${res.status}_${modelName}`;
        }
      } catch (err) {
        lastFail = err instanceof Error && err.name === "TimeoutError" ? `timeout_${modelName}` : `net_${modelName}`;
      }
    }
  }

  return { text: null, source: "studio-rule", debugReason: lastFail };
}

function buildDomainFallback(query: string, region: RegionCode): string {
  const q = query.toLowerCase();
  const isIn = region === "IN";

  if (isOffTopic(q)) {
    return isIn
      ? "Main sirf AyuuCode Studio ki websites, 3D Three.js projects, pricing aur booking mein madad karti hoon! Batayein aapko apni website kaisi banwani hai?"
      : "I only assist with AyuuCode Studio websites, 3D Three.js builds, pricing, and booking. What kind of site would you like to build?";
  }
  if (/3d|three\.?js|webgl|christmas|animation|monolith|spatial/.test(q)) {
    return isIn
      ? "Hum interactive Three.js 3D websites (snowfall, glowing 3D hero, animated models, mobile smooth 60fps fallback ke saath) ₹999 se start karte hain — aur starter 3D gift stories ₹99 se!"
      : "We craft custom interactive Three.js 3D websites starting at $25 ($3 for interactive 3D reveal cards), tuned for 60fps mobile performance.";
  }
  if (/business|shop|startup|store|brand|portfolio|gym|cafe|agency|ecommerce/.test(q)) {
    return isIn
      ? "Aapke business/brand ke liye humara Custom Business Website (₹499, ~3 din) best rahega — premium dark Obsidian glass UI, mobile-first layout, SEO aur WhatsApp booking ke saath!"
      : "Our Flagship Business & Portfolio build ($9, ~3 days) gives your brand Apple-grade responsive design, motion polish, and conversion booking.";
  }
  if (/gift|birthday|anniversary|proposal|wedding|invite|valentine/.test(q)) {
    return isIn
      ? "Special moments ke liye Interactive Story / Gift Website sirf ₹99 se start hota hai (2 din delivery) — custom naam, music aur 3D reveal ke saath!"
      : "Interactive Gift, Proposal & Event reveals start at just $3 (~2 days) with custom animations and music cues.";
  }
  if (/advance|upi|qr|pay|payment|refund|revision|trust|scam|guarantee/.test(q)) {
    return isIn
      ? "Booking confirm karne ke liye 40% UPI advance lagta hai, 30% live staging preview dekhne ke baad, aur 30% final source handover par. 2 free revisions + 14 din support milta hai!"
      : "40% secures your build slot, 30% on live staging preview approval, and 30% on final source handover — with 2 revisions included.";
  }
  if (/time|days|kitne din|urgent|fast|deadline|jaldi/.test(q)) {
    return isIn
      ? "Starter projects 2 din mein, Business sites ~3 din mein aur heavy 3D builds 5–6 din mein ready hote hain. Urgent chahiye toh Priority Express se 48h mein preview mil jaata hai!"
      : "Starter builds ship in 2 days, business sites in ~3 days, and 3D builds in 5–6 days (48h Express preview option available).";
  }
  return isIn
    ? "Bilkul! AyuuCode Studio par aap Custom Websites (₹499), 3D Three.js Websites (₹999), Interactive Gift Pages (₹99+) aur AI Agents banwa sakte hain. Apni website ki requirement ya budget batayein — main best suggestion de dungi!"
    : "At AyuuCode Studio we build Custom Websites ($9), Three.js 3D Experiences ($25), Interactive Reveals ($3+), and AI Automations. Share your idea or questions!";
}

export async function GET() {
  const keys = collectGeminiKeys();
  const hasJarvis = Boolean((process.env.JARVIS_WEBHOOK_URL || "").trim() && (process.env.JARVIS_BRIDGE_SECRET || "").trim());
  return NextResponse.json({
    ok: true,
    geminiKeyCount: keys.length,
    jarvisBridgeConfigured: hasJarvis,
    defaultModel: (process.env.GEMINI_MODEL || "gemini-flash-lite-latest").trim(),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ConciergeBody;
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const region: RegionCode = body.region === "GLOBAL" ? "GLOBAL" : "IN";
    const isIn = region === "IN";
    const prevState = sanitizeState(body.state);
    const lastUserMsg =
      [...messages].reverse().find((m) => m.role === "user")?.text?.trim() || "";

    if (!lastUserMsg) {
      return NextResponse.json({
        ok: true,
        answer: isIn
          ? "Namaste! Main AyuuCode Studio AI Concierge hoon. Website design, 3D tech, pricing ya apni requirement ke baare mein kuch bhi poochhein!"
          : "Hi! Ask me anything about AyuuCode Studio websites, Three.js 3D builds, pricing, or timelines.",
        state: prevState,
      });
    }

    const q = lastUserMsg.toLowerCase();
    const numericVal = parseBudgetNumber(lastUserMsg);

    // STAGE 1 & 2 & 3: STRICT BUDGET NEGOTIATION STATE MACHINE
    // Wait until user finishes insisting after hearing effort explanation before unlocking discount!
    if (prevState.stage === "awaiting_budget") {
      if (numericVal !== null) {
        const minAccept = isIn ? 20 : 1;
        const stated = Math.max(minAccept, numericVal);
        const regularMin = isIn ? 99 : 3;

        if (stated >= regularMin) {
          return NextResponse.json({
            ok: true,
            answer: isIn
              ? `₹${stated} mein toh aapka kaam aaram se hamare regular package mein aa jayega! Neeche 'Book Slot' form mein apni requirement submit kar dein.`
              : `$${stated} fits comfortably within our regular packages! Feel free to submit your brief in the booking section below.`,
            state: { ...DEFAULT_STATE },
          });
        }

        const budgetInr = isIn ? stated : stated * 85;
        const budgetUsd = isIn ? Math.max(1, Math.round(stated / 85)) : stated;
        const advInr = Math.max(10, Math.round(budgetInr * 0.4));
        const advUsd = Math.max(1, Math.round(budgetUsd * 0.4));

        return NextResponse.json({
          ok: true,
          answer: isIn
            ? `₹${stated} thoda mushkil lag raha hai kyunki har website mein manual coding, Three.js 3D visuals, mobile responsiveness, SEO aur hosting setup mein kaafi ghante ki mehnat lagti hai (hamare packages ₹99+ se start hote hain). Kya aap budget thoda aur adjust kar sakte hain?`
            : `$${stated} is tight because every site requires bespoke coding, responsive polish, and Three.js setup (standard tiers start at $3). Could you stretch your budget slightly?`,
          state: {
            stage: "effort_explained",
            statedBudgetInr: budgetInr,
            statedBudgetUsd: budgetUsd,
            advanceInr: advInr,
            advanceUsd: advUsd,
            pushbackCount: prevState.pushbackCount + 1,
            discountUnlocked: false, // NOT unlocked yet — explain effort first!
          },
        });
      }

      // User didn't give a number yet
      if (!/cancel|chhod|normal|thik/i.test(q)) {
        return NextResponse.json({
          ok: true,
          answer: isIn
            ? "Kripya batayein exact kitna budget aapka ban paayega? Jaise ₹30, ₹40, ₹50 ya ₹60 — tabhi main dekh paungi."
            : "Could you share your approximate target budget in numbers (e.g. $2 or ₹50)?",
          state: prevState,
        });
      }
    }

    if (prevState.stage === "effort_explained") {
      // Check if user agreed to pay regular price instead
      if (/(99|499|999|regular|normal|stretch kar|badha sak|ok full)/i.test(q) && !isLowBudgetSignal(q)) {
        return NextResponse.json({
          ok: true,
          answer: isIn
            ? "Bahut badhiya! Neeche regular Booking Form se apni website book kar lijiye — hum best quality deliver karenge."
            : "Awesome! You can lock your slot directly in the regular booking form below.",
          state: { ...DEFAULT_STATE },
        });
      }

      // User STILL insists OR repeats a low budget number -> unlock special discount button & talk to Boss!
      const updatedNum = numericVal !== null && numericVal < (isIn ? 99 : 3) ? numericVal : null;
      const effInr =
        updatedNum !== null
          ? isIn
            ? Math.max(20, updatedNum)
            : Math.max(20, updatedNum * 85)
          : prevState.statedBudgetInr || 50;
      const effUsd =
        updatedNum !== null
          ? isIn
            ? Math.max(1, Math.round(updatedNum / 85))
            : Math.max(1, updatedNum)
          : prevState.statedBudgetUsd || 1;
      const advInr = Math.max(10, Math.round(effInr * 0.4));
      const advUsd = Math.max(1, Math.round(effUsd * 0.4));

      if (isInsistenceSignal(q) || isLowBudgetSignal(q) || updatedNum !== null || q.length > 1) {
        return NextResponse.json({
          ok: true,
          answer: isIn
            ? `Thik hai, itni koshish ke baad yeh ban jayegi — main aapke liye Boss se baat kar lungi! Neechay 'Open Special ₹${effInr} Form' button aa gaya hai. Is par click karke apna Custom Discount Request form bhej dijiye — aapke ₹${effInr} budget ke hisab se ₹${advInr} advance QR banega.`
            : `Alright, after hearing you out I'll speak with the Boss for this! Click the 'Open Special $${effUsd} Request Form' button below to submit your discounted request.`,
          state: {
            stage: "discount_ready",
            statedBudgetInr: effInr,
            statedBudgetUsd: effUsd,
            advanceInr: advInr,
            advanceUsd: advUsd,
            pushbackCount: prevState.pushbackCount + 1,
            discountUnlocked: true,
          },
        });
      }
    }

    // Check fresh low-budget trigger from normal state
    if (prevState.stage === "normal" && isLowBudgetSignal(q)) {
      if (numericVal !== null && numericVal < (isIn ? 99 : 3)) {
        const stated = Math.max(isIn ? 20 : 1, numericVal);
        const budgetInr = isIn ? stated : stated * 85;
        const budgetUsd = isIn ? Math.max(1, Math.round(stated / 85)) : stated;
        return NextResponse.json({
          ok: true,
          answer: isIn
            ? `₹${stated} thoda mushkil lag raha hai kyunki custom coding, Three.js animations, responsive design aur setup mein kaafi mehnat aur waqt lagta hai (hamare packages ₹99 se start hote hain). Kya aap thoda budget badha sakte hain?`
            : `$${stated} is quite low considering custom Three.js coding, responsive layout, and hosting setup. Any chance you could stretch slightly closer to our standard tiers?`,
          state: {
            stage: "effort_explained",
            statedBudgetInr: budgetInr,
            statedBudgetUsd: budgetUsd,
            advanceInr: Math.max(10, Math.round(budgetInr * 0.4)),
            advanceUsd: Math.max(1, Math.round(budgetUsd * 0.4)),
            pushbackCount: 1,
            discountUnlocked: false,
          },
        });
      }

      return NextResponse.json({
        ok: true,
        answer: isIn
          ? "Samajh sakti hoon! Batayein aapka kitna budget hai — ₹30, ₹40, ₹50, ₹60 ya jo bhi aap afford kar sakein? Bataiye toh main dekhti hoon."
          : "I understand! Let me know what budget range works for you (e.g., $2 or ₹50) and let's see what we can work out.",
        state: {
          ...DEFAULT_STATE,
          stage: "awaiting_budget",
        },
      });
    }

    // General AyuuCode Studio AI Q&A (Jarvis bridge -> Gemini Live AI -> Smart domain fallback)
    if (isOffTopic(q)) {
      return NextResponse.json({
        ok: true,
        answer: buildDomainFallback(lastUserMsg, region),
        aiSource: "guardrail",
        state: prevState,
      });
    }

    const aiRes = await queryExternalAI(messages, region);
    return NextResponse.json({
      ok: true,
      answer: aiRes.text || buildDomainFallback(lastUserMsg, region),
      aiSource: aiRes.source,
      debugReason: aiRes.debugReason,
      state: prevState,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to reach Studio AI right now." },
      { status: 500 }
    );
  }
}
