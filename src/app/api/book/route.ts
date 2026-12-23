import { NextRequest, NextResponse } from "next/server";

interface BookingRequestBody {
  name?: string;
  email?: string;
  whatsapp?: string;
  serviceId?: string;
  serviceTitle?: string;
  addons?: string[];
  region?: "IN" | "GLOBAL";
  estimatedAmount?: string;
  estimatedInr?: number;
  estimatedUsd?: number;
  advanceAmount?: string;
  advanceInr?: number;
  isDiscountRequest?: boolean;
  timelineDays?: number;
  deadline?: string;
  brief?: string;
  companyWebsite?: string;
}

const ipRateMap = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60_000;
  const maxHits = 6;
  const hits = (ipRateMap.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (hits.length >= maxHits) {
    ipRateMap.set(ip, hits);
    return true;
  }
  hits.push(now);
  ipRateMap.set(ip, hits);
  return false;
}

function generateBookingRef(): string {
  const year = new Date().getFullYear();
  const code = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ACS-${year}-${code}`;
}

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { ok: false, error: "Too many booking attempts. Please wait a minute and try again." },
        { status: 429 }
      );
    }

    const body = (await req.json()) as BookingRequestBody;

    // Silent honeypot reject for automated form bots
    if (body.companyWebsite && body.companyWebsite.trim().length > 0) {
      return NextResponse.json({
        ok: true,
        bookingId: generateBookingRef(),
        emailSent: false,
        jarvisNotified: false,
      });
    }

    const name = String(body.name || "").trim().slice(0, 120);
    const email = String(body.email || "").trim().slice(0, 160);
    const whatsapp = String(body.whatsapp || "").trim().slice(0, 40);
    const serviceTitle = String(body.serviceTitle || body.serviceId || "Custom Website").trim().slice(0, 160);
    const region = body.region === "GLOBAL" ? "GLOBAL" : "IN";
    const estimatedAmount = String(body.estimatedAmount || "").trim().slice(0, 60);
    const advanceAmount = String(body.advanceAmount || "").trim().slice(0, 60);
    const deadline = String(body.deadline || "Flexible").trim().slice(0, 100);
    const brief = String(body.brief || "").trim().slice(0, 2000);
    const addons = Array.isArray(body.addons) ? body.addons.slice(0, 8).map(String) : [];

    if (name.length < 2 || !email.includes("@") || whatsapp.length < 6) {
      return NextResponse.json(
        { ok: false, error: "Please provide valid Name, Email, and WhatsApp/Phone details." },
        { status: 400 }
      );
    }

    const isDiscountRequest = Boolean(body.isDiscountRequest);
    const bookingId = isDiscountRequest ? `DSC-${generateBookingRef().slice(4)}` : generateBookingRef();
    const createdAt = new Date().toISOString();

    const structuredPayload = {
      booking_id: bookingId,
      client_name: name,
      email,
      whatsapp,
      service: serviceTitle,
      service_id: String(body.serviceId || ""),
      addons,
      region,
      estimated_amount: estimatedAmount,
      advance_amount: advanceAmount,
      is_discount_request: isDiscountRequest,
      payment_status: isDiscountRequest
        ? "DISCOUNT_REQUEST_AWAITING_BOSS_APPROVAL_AND_SCREENSHOT"
        : "UNPAID_REQUEST_AWAITING_WHATSAPP_SCREENSHOT",
      timeline_days: Number(body.timelineDays || 3),
      deadline,
      brief,
      created_at: createdAt,
      source: "ayuucode-studio-web",
    };

    const web3Key = (process.env.WEB3FORMS_ACCESS_KEY || "").trim();
    const jarvisWebhook = (process.env.JARVIS_WEBHOOK_URL || "").trim();
    const bridgeSecret = (process.env.JARVIS_BRIDGE_SECRET || "").trim();

    const hasValidWeb3Key = Boolean(
      web3Key && web3Key !== "your_web3forms_access_key_here"
    );

    let emailSent = false;
    let jarvisNotified = false;
    const tasks: Promise<void>[] = [];

    // 1. Honest UNPAID Slot Request email (never claims client paid; awaits WhatsApp payment screenshot)
    if (hasValidWeb3Key) {
      tasks.push(
        (async () => {
          try {
            const wRes = await fetch("https://api.web3forms.com/submit", {
              method: "POST",
              headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify({
                access_key: web3Key,
                subject: isDiscountRequest
                  ? `[AyuuCode DISCOUNT REQUEST] ${bookingId} — ${name} (Agreed Budget ${estimatedAmount} | Adv ${advanceAmount})`
                  : `[AyuuCode Studio] UNPAID Request ${bookingId} — ${name} (${estimatedAmount})`,
                from_name: "AyuuCode Studio Slot Requests",
                replyto: email,
                booking_id: bookingId,
                payment_status: isDiscountRequest
                  ? "CUSTOM DISCOUNT REQUEST — Review negotiated budget & confirm after payment screenshot on WhatsApp"
                  : "UNPAID REQUEST — Confirm only after client sends real payment screenshot on WhatsApp",
                advance_due: advanceAmount,
                name,
                email,
                whatsapp,
                region,
                service: serviceTitle,
                addons: addons.join(", ") || "None",
                estimated_budget: estimatedAmount,
                deadline,
                message: `[UNPAID ENQUIRY - Advance due: ${advanceAmount}]\n${brief || "No additional notes provided."}`,
              }),
              signal: AbortSignal.timeout(6000),
            });
            const wData = await wRes.json().catch(() => ({}));
            emailSent = Boolean(wRes.ok && wData?.success);
          } catch {
            emailSent = false;
          }
        })()
      );
    }

    // 2. Non-blocking J.A.R.V.I.S. Mark VII signed webhook push (max 4s timeout)
    if (jarvisWebhook && bridgeSecret) {
      tasks.push(
        (async () => {
          try {
            const jRes = await fetch(jarvisWebhook, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "X-Studio-Secret": bridgeSecret,
              },
              body: JSON.stringify(structuredPayload),
              signal: AbortSignal.timeout(4000),
            });
            jarvisNotified = jRes.ok;
          } catch {
            jarvisNotified = false;
          }
        })()
      );
    }

    await Promise.allSettled(tasks);

    return NextResponse.json({
      ok: true,
      bookingId,
      paymentStatus: "UNPAID_REQUEST",
      emailSent,
      jarvisNotified,
      clientSubmitKey: !emailSent && hasValidWeb3Key ? web3Key : undefined,
      emailConfigured: hasValidWeb3Key,
      receivedAt: createdAt,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
