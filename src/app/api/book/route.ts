import { NextRequest, NextResponse } from "next/server";

interface BookingRequestBody {
  stage?: "reserve" | "confirm_payment";
  bookingId?: string;
  utrNumber?: string;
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

    const stage = body.stage === "confirm_payment" ? "confirm_payment" : "reserve";
    const name = String(body.name || "").trim().slice(0, 120);
    const email = String(body.email || "").trim().slice(0, 160);
    const whatsapp = String(body.whatsapp || "").trim().slice(0, 40);
    const serviceTitle = String(body.serviceTitle || body.serviceId || "Custom Website").trim().slice(0, 160);
    const region = body.region === "GLOBAL" ? "GLOBAL" : "IN";
    const estimatedAmount = String(body.estimatedAmount || "").trim().slice(0, 60);
    const deadline = String(body.deadline || "Flexible").trim().slice(0, 100);
    const brief = String(body.brief || "").trim().slice(0, 2000);
    const addons = Array.isArray(body.addons) ? body.addons.slice(0, 8).map(String) : [];

    if (name.length < 2 || !email.includes("@") || whatsapp.length < 6) {
      return NextResponse.json(
        { ok: false, error: "Please provide valid Name, Email, and WhatsApp/Phone details." },
        { status: 400 }
      );
    }

    const web3Key = (process.env.WEB3FORMS_ACCESS_KEY || "").trim();
    const hasValidWeb3Key = Boolean(
      web3Key && web3Key !== "your_web3forms_access_key_here"
    );

    const requestedBookingId = String(body.bookingId || "")
      .trim()
      .replace(/[^A-Z0-9-]/gi, "")
      .slice(0, 24);
    const bookingId = requestedBookingId || generateBookingRef();
    const createdAt = new Date().toISOString();

    // Stage 1: Generate Booking ID & return pending payment intent WITHOUT firing fake confirmation emails
    if (stage === "reserve") {
      return NextResponse.json({
        ok: true,
        stage: "payment_pending",
        bookingId,
        emailSent: false,
        jarvisNotified: false,
        emailConfigured: hasValidWeb3Key,
        receivedAt: createdAt,
      });
    }

    // Stage 2: Require UTR / Payment Reference before emailing or confirming slot
    const utrNumber = String(body.utrNumber || "")
      .trim()
      .replace(/[^a-zA-Z0-9-_]/g, "")
      .slice(0, 48);
    if (utrNumber.length < 6) {
      return NextResponse.json(
        {
          ok: false,
          error:
            region === "IN"
              ? "Kripya kam se kam 6 digit/letter ka valid UPI UTR / Transaction Reference ID daalein."
              : "Please enter a valid payment transaction reference ID (min 6 characters).",
        },
        { status: 400 }
      );
    }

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
      advance_amount: String(body.advanceAmount || ""),
      utr_number: utrNumber,
      payment_status: "ADVANCE_SUBMITTED_VERIFY_UTR",
      timeline_days: Number(body.timelineDays || 6),
      deadline,
      brief,
      created_at: createdAt,
      source: "ayuucode-studio-web",
    };

    const jarvisWebhook = (process.env.JARVIS_WEBHOOK_URL || "").trim();
    const bridgeSecret = (process.env.JARVIS_BRIDGE_SECRET || "").trim();

    let emailSent = false;
    let jarvisNotified = false;

    const tasks: Promise<void>[] = [];

    // 1. Guaranteed Web3Forms email backup (runs only after UTR / payment reference submitted)
    if (hasValidWeb3Key) {
      tasks.push(
        (async () => {
          try {
            const wRes = await fetch("https://api.web3forms.com/submit", {
              method: "POST",
              headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify({
                access_key: web3Key,
                subject: `[AyuuCode Studio] Advance Paid (${bookingId}) — UTR ${utrNumber} — ${name}`,
                from_name: "AyuuCode Studio Payment Desk",
                replyto: email,
                booking_id: bookingId,
                payment_status: "ADVANCE PAID CLAIMED — VERIFY UTR BEFORE STARTING",
                utr_transaction_id: utrNumber,
                advance_amount: String(body.advanceAmount || ""),
                name,
                email,
                whatsapp,
                region,
                service: serviceTitle,
                addons: addons.join(", ") || "None",
                estimated_budget: estimatedAmount,
                deadline,
                message: `UTR/Ref: ${utrNumber} | Advance: ${String(body.advanceAmount || "")}\nBrief: ${brief || "No additional notes provided."}`,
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
      stage: "payment_submitted",
      bookingId,
      utrNumber,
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
