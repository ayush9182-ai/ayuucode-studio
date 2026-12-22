import { ImageResponse } from "next/og";

export const alt = "AyuuCode Studio — Websites, 3D Three.js & AI Experiences Starting at INR 99";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "radial-gradient(circle at 75% 25%, rgba(41,151,255,0.28), #050507 62%)",
          color: "#f5f5f7",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(41,151,255,0.6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              fontWeight: 800,
              color: "#2997ff",
            }}
          >
            A
          </div>
          <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>
            AyuuCode Studio
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 920 }}>
          <span style={{ fontSize: 18, color: "#60a5fa", letterSpacing: "0.18em", fontWeight: 600 }}>
            SPATIAL 3D · NEXT.JS · AI WORKFLOWS
          </span>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.08, color: "#ffffff" }}>
            Websites jo sirf dikhti nahi, feel hoti hain.
          </div>
          <div style={{ fontSize: 26, color: "#a1a1aa", lineHeight: 1.4 }}>
            Interactive Gift Reveals, Portfolio Websites, 3D Three.js Experiences & AI Suites — starting at Rs. 99.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: 24,
            fontSize: 20,
            color: "#d4d4d8",
          }}
        >
          <span>Starts at Rs. 99 ($3 Global) · 60fps Three.js</span>
          <span style={{ color: "#30d158", fontWeight: 600 }}>New Delhi, India · Worldwide</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
