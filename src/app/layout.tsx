import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { studioConfig } from "@/config/studio";
import { getSiteUrl } from "@/lib/siteUrl";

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

const siteUrl = getSiteUrl();
const googleVerifyToken = (process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "").trim() || undefined;

export const viewport: Viewport = {
  themeColor: "#050507",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: studioConfig.brand.name,
  alternates: {
    canonical: "/",
  },
  title: {
    default: `${studioConfig.brand.name} — Custom 3D Websites, Interactive Gifts & AI Builds (Starts ₹99)`,
    template: `%s | ${studioConfig.brand.name}`,
  },
  description:
    "AyuuCode Studio (Ayyucode Studio) by Ayush Kumar — affordable Apple-grade Obsidian websites, interactive 60fps Three.js 3D experiences, birthday gift sites & AI agents starting at ₹99.",
  keywords: [
    "AyuuCode Studio",
    "Ayyucode Studio",
    "AyuuCode",
    "Ayyucode",
    "Ayuu Code Studio",
    "Ayush Kumar web developer",
    "₹99 website India",
    "3D Three.js website developer India",
    "interactive birthday gift website",
    "Apple style dark website design",
    "Next.js interactive portfolio",
    "Custom AI web agent",
  ],
  authors: [{ name: studioConfig.brand.founder, url: siteUrl }],
  creator: studioConfig.brand.founder,
  publisher: studioConfig.brand.name,
  category: "Web Design & 3D Engineering",
  verification: googleVerifyToken ? { google: googleVerifyToken } : undefined,
  openGraph: {
    type: "website",
    locale: "en_IN",
    alternateLocale: ["en_US"],
    url: siteUrl,
    siteName: studioConfig.brand.name,
    title: `${studioConfig.brand.name} — 3D Websites & Interactive Experiences Starting at ₹99`,
    description:
      "Cupertino-grade spatial web engineering, interactive 3D Three.js showcases, birthday gift pages & AI workflows starting at ₹99.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${studioConfig.brand.name} — 3D Websites & AI Studio (Starts ₹99)`,
    description:
      "Interactive 3D Three.js websites, birthday story reveals & AI workflows built by AyuuCode Studio.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: studioConfig.brand.name,
        alternateName: ["Ayyucode Studio", "AyuuCode", "Ayuu Code Studio"],
        inLanguage: "en-IN",
      },
      {
        "@type": "ProfessionalService",
        "@id": `${siteUrl}/#studio`,
        name: studioConfig.brand.name,
        alternateName: "Ayyucode Studio",
        url: siteUrl,
        email: studioConfig.brand.email,
        sameAs: [studioConfig.brand.instagramUrl],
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
      },
      {
        "@type": "FAQPage",
        mainEntity: studioConfig.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q.IN,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a.IN,
          },
        })),
      },
    ],
  };

  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} dark`}>
      <body className="min-h-screen bg-[#050507] font-sans text-[#f5f5f7] selection:bg-[#2997ff]/30 selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredGraph) }}
        />
        {children}
      </body>
    </html>
  );
}
