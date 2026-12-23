export type RegionCode = "IN" | "GLOBAL";

export interface LocalizedText {
  IN: string;
  GLOBAL: string;
}

export interface StudioService {
  id: string;
  badge: LocalizedText;
  title: LocalizedText;
  tagline: LocalizedText;
  priceInr: number;
  priceUsd: number;
  baseDays: number;
  featured?: boolean;
  deliverables: {
    IN: string[];
    GLOBAL: string[];
  };
}

export interface StudioAddon {
  id: string;
  label: LocalizedText;
  description: LocalizedText;
  priceInr: number;
  priceUsd: number;
  extraDays: number; // negative reduces timeline (rush delivery)
}

export interface ShowcaseProject {
  id: string;
  category: string;
  title: string;
  subtitle: LocalizedText;
  metrics: LocalizedText;
  stack: string[];
  accentHex: string;
  summary: LocalizedText;
}

export interface StudioTemplate {
  id: "gift-reveal" | "dev-portfolio" | "product-drop" | "ai-desk";
  serviceId: string;
  title: string;
  category: LocalizedText;
  description: LocalizedText;
  priceInr: number;
  priceUsd: number;
  tag: string;
  accentHex: string;
}

export const studioConfig = {
  brand: {
    name: "AyuuCode Studio",
    shortName: "AYUUCODE",
    founder: "Ayush Kumar",
    location: "New Delhi, India · Worldwide",
    email: "ayuucodestudio@gmail.com",
    instagramHandle: "ayuucode_studio",
    instagramUrl: "https://www.instagram.com/ayuucode_studio/",
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
    upiId: process.env.NEXT_PUBLIC_UPI_ID || "",
    paypalLink: process.env.NEXT_PUBLIC_PAYPAL_HANDLE || "",
    availabilityBadge: {
      IN: "Bookings Open · Starts at ₹99",
      GLOBAL: "Accepting Commissions · Starts at $3",
    },
  },

  copy: {
    heroEyebrow: {
      IN: "SPATIAL 3D · OBSIDIAN GLASS · ₹99+ LAUNCH",
      GLOBAL: "BESPOKE WEBGL 3D & SPATIAL INTERACTION STUDIO",
    },
    heroTitle: {
      IN: "Websites jo sirf dikhti nahi, feel hoti hain.",
      GLOBAL: "Digital experiences built to feel effortless.",
    },
    heroSubtitle: {
      IN: "Apple-level frosted 3D depth, interactive Three.js motion aur pocket-friendly ₹99+ pricing — taaki har creator, gift aur startup premium web launch kar sake.",
      GLOBAL:
        "Cupertino-grade spatial depth, interactive Three.js WebGL scenes, and creator-friendly pricing starting at $3.",
    },
    ctaPrimary: {
      IN: "Book From ₹99",
      GLOBAL: "Start From $3",
    },
    ctaSecondary: {
      IN: "Live Price Estimate",
      GLOBAL: "Estimate Scope",
    },
    estimatorTitle: {
      IN: "Apna Project Configure Karo",
      GLOBAL: "Configure Your Scope & Estimate",
    },
    estimatorSubtitle: {
      IN: "Service + add-ons select karo aur live price & timeline dekho — koi hidden charges nahi.",
      GLOBAL: "Select your base architecture and enhancements for transparent pricing and turnaround.",
    },
  },

  advancePolicy: {
    advancePercent: 40,
    title: {
      IN: "Transparent Booking & Advance Policy",
      GLOBAL: "Transparent Booking & Milestone Policy",
    },
    milestones: {
      IN: [
        "40% Advance to lock your dedicated studio slot (UPI / Bank Transfer).",
        "30% Live staging preview approve hone ke baad — bina compromise adjustments ke saath.",
        "30% Final handover: Full clean GitHub source code + Vercel/Custom domain deploy.",
        "Included: 2 dedicated polish revision rounds + 14 din post-launch bug support.",
      ],
      GLOBAL: [
        "40% Advance retainer secures your build slot via PayPal, Wise, or International Card.",
        "30% Upon interactive staging preview sign-off — includes structured polish refinements.",
        "30% Prior to production domain cutover and full repository source transfer.",
        "Included: 2 dedicated revision sprints + 14-day post-launch warranty.",
      ],
    },
    paymentLabel: {
      IN: "Recommended for India: Instant UPI (Zero Gateway Fee)",
      GLOBAL: "Global Clients: PayPal / International Wire",
    },
  },

  services: [
    {
      id: "interactive-story",
      badge: { IN: "STARTS AT ₹99", GLOBAL: "STARTER · $3" },
      title: {
        IN: "Interactive Gift, Wish & Bio Reveal",
        GLOBAL: "Interactive Memory & Reveal Card",
      },
      tagline: {
        IN: "Birthday, proposal, ya bio-link ke liye glowing 3D chapters aur particle reveal — sirf ₹99 mein.",
        GLOBAL: "Cinematic chapter reveal and particle celebration crafted for gifts, links, and milestones.",
      },
      priceInr: 99,
      priceUsd: 3,
      baseDays: 2,
      deliverables: {
        IN: [
          "Custom Hinglish/English interactive story page",
          "3D particle effects, music cues & mobile feel",
          "Instant shareable Vercel link + fast setup",
        ],
        GLOBAL: [
          "Custom interactive narrative & reveal flow",
          "Ambient 3D WebGL particles & audio polish",
          "Shareable mobile-native edge URL",
        ],
      },
    },
    {
      id: "web-flagship",
      badge: { IN: "MOST POPULAR", GLOBAL: "FLAGSHIP" },
      title: {
        IN: "Custom Business & Portfolio Website",
        GLOBAL: "Flagship Business & Portfolio Web",
      },
      tagline: {
        IN: "Apple-grade glassmorphism site, ultra-fast load, SEO ready — sabse pocket-friendly rate par.",
        GLOBAL: "Engineered with frosted spatial UI, crisp motion choreography, and conversion SEO.",
      },
      priceInr: 499,
      priceUsd: 9,
      baseDays: 3,
      featured: true,
      deliverables: {
        IN: [
          "Custom responsive Next.js architecture",
          "Smooth Framer Motion scroll & hover interactions",
          "Technical SEO, OpenGraph & Vercel edge deploy",
        ],
        GLOBAL: [
          "Bespoke Next.js App Router codebase",
          "Fluid micro-interactions & adaptive dark glass UI",
          "Full Schema/OG SEO + edge cloud launch",
        ],
      },
    },
    {
      id: "three-experience",
      badge: { IN: "3D INTERACTIVE", GLOBAL: "3D WEBGL" },
      title: {
        IN: "3D / Three.js Brand Landing Page",
        GLOBAL: "3D / Three.js Interactive Experience",
      },
      tagline: {
        IN: "60fps frosted WebGL showcase, refractive 3D monoliths + scroll-driven camera story.",
        GLOBAL: "Custom real-time Three.js hero objects, studio lighting, and device-safe 60fps DPR.",
      },
      priceInr: 999,
      priceUsd: 19,
      baseDays: 5,
      deliverables: {
        IN: [
          "Custom Three.js / R3F interactive 3D centerpiece",
          "Low-power GPU fallback taaki mobile slow na ho",
          "Interactive 360° drag & scroll choreography",
        ],
        GLOBAL: [
          "Custom Three.js scene with metallic/glass shaders",
          "Adaptive GPU throttling & graceful WebGL fallback",
          "Interactive 360° orbit & product storytelling",
        ],
      },
    },
    {
      id: "ai-automation",
      badge: { IN: "AI SYSTEMS", GLOBAL: "AI + WORKFLOWS" },
      title: {
        IN: "Custom AI Agents & Automation Suite",
        GLOBAL: "Custom AI Assistants & Automations",
      },
      tagline: {
        IN: "WhatsApp/Web AI concierge, lead capture webhook, aur smart autonomous workflows.",
        GLOBAL: "Turnkey AI assistants, webhook routers, and automated lead-to-CRM pipelines.",
      },
      priceInr: 1499,
      priceUsd: 29,
      baseDays: 6,
      deliverables: {
        IN: [
          "Custom AI assistant + strict security guardrails",
          "Email / Webhook / Sheet real-time lead sync",
          "Rate limits, prompt tuning & deploy handover",
        ],
        GLOBAL: [
          "Domain-trained AI chat concierge + guardrails",
          "Serverless API webhooks & automated email routing",
          "Production hardening & documentation",
        ],
      },
    },
  ] satisfies StudioService[],

  addons: [
    {
      id: "addon-3d",
      label: { IN: "Interactive 3D Hero Upgrade", GLOBAL: "Interactive 3D Scene Module" },
      description: {
        IN: "Custom Three.js geometry + mouse parallax particles",
        GLOBAL: "Bespoke Three.js shaders & scroll-reactive depth",
      },
      priceInr: 199,
      priceUsd: 4,
      extraDays: 1,
    },
    {
      id: "addon-seo",
      label: { IN: "Speed & Schema SEO Boost", GLOBAL: "Core Vitals & SEO Booster" },
      description: {
        IN: "JSON-LD schema, sitemap, OG cards, 95+ Lighthouse tune",
        GLOBAL: "Structured schema markup, metadata & asset tuning",
      },
      priceInr: 99,
      priceUsd: 2,
      extraDays: 1,
    },
    {
      id: "addon-ai-chat",
      label: { IN: "AI Booking Concierge Widget", GLOBAL: "Read-Only AI Concierge Widget" },
      description: {
        IN: "24/7 visitor queries handle karne wala smart assistant",
        GLOBAL: "Interactive floating Q&A assistant guiding visitors",
      },
      priceInr: 249,
      priceUsd: 5,
      extraDays: 1,
    },
    {
      id: "addon-rush",
      label: { IN: "Priority Express Rush Track", GLOBAL: "24–48h Priority Express Track" },
      description: {
        IN: "Dedicated sprint lane — delivery speed ~40% faster",
        GLOBAL: "Focused priority build queue cutting lead time",
      },
      priceInr: 149,
      priceUsd: 3,
      extraDays: -1,
    },
  ] satisfies StudioAddon[],

  showcase: [
    {
      id: "kronos-audio",
      category: "3D Product Launch",
      title: "Kronos Spatial Acoustics",
      subtitle: {
        IN: "Brushed titanium WebGL turntable + scroll-reactive soundstage",
        GLOBAL: "Brushed titanium WebGL hardware reveal with scroll-linked staging",
      },
      metrics: { IN: "60fps Mobile + 3.4x Pre-orders", GLOBAL: "60fps Mobile · 3.4x Conversion Lift" },
      stack: ["Next.js", "Three.js", "R3F", "Framer Motion"],
      accentHex: "#2997ff",
      summary: {
        IN: "Ultra-dark obsidian canvas par metallic lighting aur interactive spatial hotspots banaye gaye.",
        GLOBAL: "Engineered with adaptive pixel-ratio Three.js materials, crisp lighting contrast, and frictionless pre-order capture.",
      },
    },
    {
      id: "veloce-quant",
      category: "Fintech SaaS Console",
      title: "Veloce Quant Terminal",
      subtitle: {
        IN: "Apple-grade Bento analytics workspace aur instant dark HUD",
        GLOBAL: "High-density frosted Bento workspace built for algorithmic desks",
      },
      metrics: { IN: "99 Lighthouse Score · 14ms UI", GLOBAL: "99 Performance · Zero Layout Shift" },
      stack: ["TypeScript", "Next.js", "Tailwind", "Recharts"],
      accentHex: "#30d158",
      summary: {
        IN: "Live portfolio estimators, keyboard command palette, aur razor-thin hairline borders.",
        GLOBAL: "Real-time parameter tuning with tabular-numeric precision and zero-lag interactive filters.",
      },
    },
    {
      id: "starlight-chapter",
      category: "Interactive Gift Film",
      title: "Written in Titanium",
      subtitle: {
        IN: "4-chapter emotional birthday story web app + particle finale",
        GLOBAL: "Multi-chapter interactive keepsake featuring particle choreography",
      },
      metrics: { IN: "Delivered in 72h · 100% Custom", GLOBAL: "72h Turnaround · Mobile Native Feel" },
      stack: ["Next.js", "WebGL", "Web Audio", "Motion"],
      accentHex: "#bf5af2",
      summary: {
        IN: "Secret passcode lock, Hinglish personalized voice notes, aur starry Three.js sky.",
        GLOBAL: "Private passkey gate, synchronized soundtrack reveal, and bespoke typographic chapters.",
      },
    },
  ] satisfies ShowcaseProject[],

  process: [
    {
      step: "01",
      title: { IN: "Scope & Slot Lock", GLOBAL: "Scope & Slot Lock" },
      desc: {
        IN: "Estimator se service select karo aur booking bhejo — 40% advance par studio slot turant confirm.",
        GLOBAL: "Configure your build scope and submit your brief. A 40% retainer locks your sprint date immediately.",
      },
    },
    {
      step: "02",
      title: { IN: "Visual & 3D Direction", GLOBAL: "Interactive Prototype" },
      desc: {
        IN: "48h ke andar first interactive Vercel preview link milta hai jisse tum phone/laptop par feel kar sako.",
        GLOBAL: "Within 48 hours you test a live Vercel staging link with real motion and responsive breakpoints.",
      },
    },
    {
      step: "03",
      title: { IN: "Polish & Revisions", GLOBAL: "Sprint Refinement" },
      desc: {
        IN: "2 focused revision rounds mein copy, animations, aur 60fps performance tune karte hain.",
        GLOBAL: "Two dedicated refinement passes dialing in micro-interactions, typography, and Lighthouse speed.",
      },
    },
    {
      step: "04",
      title: { IN: "Source & Launch", GLOBAL: "Global Handover" },
      desc: {
        IN: "Custom domain setup, clean codebase handover, aur 14 din free maintenance shield.",
        GLOBAL: "Clean repository transfer, custom DNS go-live, and 14 days of proactive warranty support.",
      },
    },
  ],

  templates: [
    {
      id: "gift-reveal",
      serviceId: "interactive-story",
      title: "Midnight Gift & Birthday Reveal",
      category: { IN: "₹99 Starter Interactive", GLOBAL: "$3 Starter Reveal" },
      description: {
        IN: "Recipient ka naam type karo, candle/gift unlock dabao aur interactive celebration live try karo!",
        GLOBAL: "Type a recipient name, unlock chapters, and test live celebration choreography.",
      },
      priceInr: 99,
      priceUsd: 3,
      tag: "Most Popular ₹99",
      accentHex: "#f43f5e",
    },
    {
      id: "dev-portfolio",
      serviceId: "web-flagship",
      title: "Obsidian Creator Portfolio",
      category: { IN: "₹499 Flagship Site", GLOBAL: "$9 Portfolio Web" },
      description: {
        IN: "Theme color badlo, project tabs filter karo aur bento layout ka live speed feel karo.",
        GLOBAL: "Switch live accent palettes, filter Bento projects, and inspect responsive layout.",
      },
      priceInr: 499,
      priceUsd: 9,
      tag: "Creator Pick",
      accentHex: "#2997ff",
    },
    {
      id: "product-drop",
      serviceId: "three-experience",
      title: "Chronos Spatial Product Drop",
      category: { IN: "₹999 3D Brand Page", GLOBAL: "$19 3D Showcase" },
      description: {
        IN: "Finish select karo, angle ghumao aur clickable product hotspots tap karke specs dekho.",
        GLOBAL: "Swap metallic finishes, rotate angles, and inspect interactive spec hotspots.",
      },
      priceInr: 999,
      priceUsd: 19,
      tag: "Spatial UI",
      accentHex: "#a855f7",
    },
    {
      id: "ai-desk",
      serviceId: "ai-automation",
      title: "Pulse AI Lead & Booking Bot",
      category: { IN: "₹1,499 AI Automation", GLOBAL: "$29 AI Suite" },
      description: {
        IN: "Live AI assistant se chat karke dekho kaise smart replies + instant lead routing kaam karti hai.",
        GLOBAL: "Test interactive AI sales replies and real-time webhook pipeline animations.",
      },
      priceInr: 1499,
      priceUsd: 29,
      tag: "AI Ready",
      accentHex: "#30d158",
    },
  ] satisfies StudioTemplate[],

  faqs: [
    {
      q: {
        IN: "Kya 3D Three.js website low-end mobile par hang hoti hai?",
        GLOBAL: "Will Three.js scenes slow down mobile browsers or older GPUs?",
      },
      a: {
        IN: "Bilkul nahi. Hum adaptive DPR (max 1.5–2), reduced-motion checks, aur automatic WebGL fallback use karte hain taaki har device par site 60fps butter-smooth chale.",
        GLOBAL:
          "Never. Every WebGL experience uses capped adaptive DPR, prefers-reduced-motion guards, and a zero-dependency CSS/SVG fallback if hardware acceleration is disabled.",
      },
    },
    {
      q: {
        IN: "Booking ke baad payment kaise hoti hai?",
        GLOBAL: "How do advance payments and milestones work?",
      },
      a: {
        IN: "India ke liye 40% advance UPI se zero extra fee ke saath hota hai. Global clients PayPal ya Wise ke through USD mein pay kar sakte hain. Remaining balance live staging preview dekhne ke baad.",
        GLOBAL:
          "India commissions settle via instant UPI with zero gateway markup; global bookings run cleanly via PayPal or Wise. The remaining balance is due only after you review the live preview.",
      },
    },
    {
      q: {
        IN: "Booking karne par response kitni der mein milta hai?",
        GLOBAL: "How quickly do I hear back after submitting the booking form?",
      },
      a: {
        IN: "Form submit hote hi confirmation email aata hai aur humare studio dashboard + JARVIS assistant par instant alert jaata hai — typically 2 se 4 ghante mein WhatsApp/Email reply aa jaata hai.",
        GLOBAL:
          "Instant reference confirmation via email and direct notification to our studio engineering desk. Expect a kickoff reply within 2–4 business hours.",
      },
    },
  ],
};

export function formatStudioCurrency(amountInr: number, amountUsd: number, region: RegionCode): string {
  if (region === "IN") {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amountInr);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amountUsd);
}
