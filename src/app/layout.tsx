import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { studioConfig } from "@/config/studio";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ayuucode-studio.vercel.app";

export const viewport: Viewport = {
  themeColor: "#050507",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${studioConfig.brand.name} — Apple-Grade Websites, 3D Three.js & AI Experiences`,
    template: `%s | ${studioConfig.brand.name}`,
  },
  description:
    "Obsidian & brushed-titanium bespoke web studio engineering 60fps Three.js websites, interactive gift stories, and autonomous AI workflows for India & Global founders.",
  keywords: [
    "AyuuCode Studio",
    "Three.js web developer India",
    "Apple style website design",
    "Next.js interactive portfolio",
    "3D landing page studio",
    "Custom AI web agent",
  ],
  authors: [{ name: studioConfig.brand.founder, url: siteUrl }],
  creator: studioConfig.brand.founder,
  openGraph: {
    type: "website",
    locale: "en_IN",
    alternateLocale: ["en_US"],
    url: siteUrl,
    siteName: studioConfig.brand.name,
    title: `${studioConfig.brand.name} — Bespoke Web & Real-Time 3D Craft`,
    description:
      "Cupertino-grade spatial web engineering, interactive 3D product showcases, and custom AI assistants built for high-converting launches.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${studioConfig.brand.name} — Apple-Level Web & 3D Studio`,
    description:
      "Interactive 3D web experiences, bespoke story gifts & AI workflows with live INR/USD booking.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: studioConfig.brand.name,
    url: siteUrl,
    founder: {
      "@type": "Person",
      name: studioConfig.brand.founder,
    },
    areaServed: ["IN", "US", "GB", "AE", "Worldwide"],
    priceRange: "₹99 - ₹1,499 / $3 - $29",
    serviceType: [
      "Custom Next.js Web Development",
      "Three.js Interactive 3D Websites",
      "Interactive Digital Story & Gift Experiences",
      "Custom AI Agents & Automation",
    ],
  };

  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} dark`}>
      <body className="min-h-screen bg-[#050507] font-sans text-[#f5f5f7] selection:bg-[#2997ff]/30 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
