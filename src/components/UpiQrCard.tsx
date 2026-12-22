"use client";

import React, { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, ExternalLink, QrCode, Smartphone } from "lucide-react";
import type { RegionCode } from "@/config/studio";

interface UpiQrCardProps {
  region: RegionCode;
  upiId: string;
  paypalLink: string;
  payeeName: string;
  amountInr: number;
  amountText: string;
  bookingId: string;
}

export default function UpiQrCard({
  region,
  upiId,
  paypalLink,
  payeeName,
  amountInr,
  amountText,
  bookingId,
}: UpiQrCardProps) {
  const [qrUrl, setQrUrl] = useState<string>("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  const cleanUpi = upiId.trim();

  const upiUri = useMemo(() => {
    if (!cleanUpi) return "";
    const params = new URLSearchParams({
      pa: cleanUpi,
      pn: payeeName,
      am: Math.max(1, amountInr).toFixed(2),
      cu: "INR",
      tn: `AyuuCode ${bookingId}`,
    });
    return `upi://pay?${params.toString()}`;
  }, [cleanUpi, payeeName, amountInr, bookingId]);

  useEffect(() => {
    let active = true;
    if (region !== "IN" || !upiUri) {
      setQrUrl("");
      return;
    }
    QRCode.toDataURL(upiUri, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: "#050507",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {
        if (active) setQrUrl("");
      });
    return () => {
      active = false;
    };
  }, [region, upiUri]);

  if (region === "GLOBAL") {
    const cleanPaypal = paypalLink.trim();
    const paypalHref = cleanPaypal
      ? cleanPaypal.startsWith("http")
        ? cleanPaypal
        : `https://${cleanPaypal}`
      : "";

    return (
      <div className="rounded-2xl border border-white/15 bg-black/50 p-4 text-center">
        <div className="font-mono text-[11px] uppercase tracking-wider text-[#60a5fa]">
          Global Advance Retainer · {amountText}
        </div>
        {paypalHref ? (
          <a
            href={paypalHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#2997ff] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#3b82f6]"
          >
            <span>Pay {amountText} via PayPal</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : (
          <p className="mt-2 text-xs text-zinc-400">
            International invoice link will be emailed / shared on WhatsApp before sprint kickoff.
          </p>
        )}
      </div>
    );
  }

  if (!cleanUpi) {
    return (
      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-center text-xs text-amber-200">
        <QrCode className="mx-auto mb-2 h-7 w-7 text-amber-300" />
        <div className="font-semibold">UPI QR Configure Nahi Hai</div>
        <p className="mt-1 text-[11px] text-amber-200/80">
          Direct QR payment enable karne ke liye Vercel env mein `NEXT_PUBLIC_UPI_ID` set karein. Tab tak WhatsApp se UPI link maang sakte hain.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/15 bg-black/55 p-4 text-center">
      <div className="flex items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#60a5fa]">
        <QrCode className="h-3.5 w-3.5" />
        <span>Scan & Pay Advance · {amountText}</span>
      </div>

      <div className="mt-3 flex justify-center">
        {qrUrl ? (
          // White quiet zone makes UPI scanner camera detection reliable in dark mode
          <img
            src={qrUrl}
            alt={`UPI QR for ${amountText}`}
            width={176}
            height={176}
            className="h-44 w-44 rounded-2xl border-4 border-white bg-white shadow-[0_0_30px_rgba(41,151,255,0.25)]"
          />
        ) : (
          <div className="flex h-44 w-44 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-xs text-zinc-400">
            Generating QR...
          </div>
        )}
      </div>

      <div className="mt-3 flex items-center justify-center gap-2 font-mono text-xs text-zinc-300">
        <span>UPI: {cleanUpi}</span>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(cleanUpi);
              setCopiedUpi(true);
              setTimeout(() => setCopiedUpi(false), 1800);
            } catch {
              setCopiedUpi(false);
            }
          }}
          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[10px] text-zinc-200 hover:bg-white/15"
        >
          {copiedUpi ? <Check className="h-3 w-3 text-[#30d158]" /> : <Copy className="h-3 w-3" />}
          <span>{copiedUpi ? "Copied" : "Copy"}</span>
        </button>
      </div>

      {upiUri && (
        <a
          href={upiUri}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#2997ff]/40 bg-[#2997ff]/15 py-2.5 text-xs font-semibold text-[#93c5fd] transition hover:bg-[#2997ff]/25"
        >
          <Smartphone className="h-3.5 w-3.5" />
          <span>Open UPI App to Pay {amountText}</span>
        </a>
      )}
    </div>
  );
}
