import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://smartmoney.futurelabstudios.com";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#d4a574" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1a2e" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: "Smart Money — AI-Powered Personal Finance | Futurelab Studios",
    template: "%s | Smart Money",
  },
  description:
    "The smartest personal finance app for Indian investors. Track investments, insurance, loans & taxes. Get advice from 3 AI advisors — The Optimist, The Critic & The Money God. Bring your own AI API key.",
  keywords: [
    "personal finance India",
    "investment tracker",
    "AI financial advisor",
    "mutual funds India",
    "SIP calculator",
    "tax planning 80C",
    "portfolio tracker",
    "Smart Money",
    "Futurelab Studios",
    "NPS",
    "PPF",
    "ELSS",
    "health insurance",
    "term insurance",
    "index funds India",
  ],
  authors: [{ name: "Futurelab Studios", url: "https://futurelabstudios.com" }],
  creator: "Futurelab Studios",
  publisher: "Futurelab Studios",
  metadataBase: new URL(siteUrl),

  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },

  manifest: "/site.webmanifest",

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Smart Money by Futurelab Studios",
    title: "Smart Money — AI-Powered Personal Finance for Indian Investors",
    description:
      "Track all your investments, insurance & taxes in one place. Get advice from 3 AI advisors who debate your financial decisions — The Optimist champions growth, The Critic stress-tests risk, and The Money God delivers the balanced verdict.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Smart Money by Futurelab Studios — AI-powered personal finance dashboard",
        type: "image/png",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Smart Money — AI-Powered Personal Finance",
    description:
      "3 AI advisors debate your money decisions. Track investments, insurance, loans & taxes. Built for Indian investors. Bring your own AI API.",
    images: ["/twitter-card.png"],
    creator: "@futurelabstudio",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },

  category: "finance",

  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "apple-mobile-web-app-title": "Smart Money",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col relative overflow-x-hidden">
        <div className="orb w-96 h-96 bg-gold top-10 -left-48 animate-pulse-soft" />
        <div className="orb w-80 h-80 bg-emerald bottom-20 -right-40 animate-pulse-soft" style={{ animationDelay: '2s' }} />
        <div className="orb w-64 h-64 bg-sapphire top-1/2 left-1/3 animate-pulse-soft" style={{ animationDelay: '4s' }} />

        <header className="sticky top-0 z-50 glass border-b border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg shadow-gold/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/icon.svg" alt="Smart Money" width={40} height={40} className="w-full h-full" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold text-cream tracking-wide" style={{ fontFamily: 'Cinzel, serif' }}>
                    Smart Money
                  </h1>
                  <p className="text-[10px] text-gold/60 tracking-widest uppercase">by Futurelab Studios</p>
                </div>
              </div>
              <nav className="hidden sm:flex items-center gap-1">
                <NavLink href="#dashboard" label="Dashboard" />
                <NavLink href="#investments" label="Investments" />
                <NavLink href="#advisors" label="Advisors" />
              </nav>
              <button className="sm:hidden text-gold p-2" aria-label="Menu">
                <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 12h18M3 6h18M3 18h18" />
                </svg>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="glass border-t border-white/5 py-6 mt-12">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-gold/50 text-sm tracking-wider" style={{ fontFamily: 'Cinzel, serif' }}>
              crafted at Futurelab Studios
            </p>
            <p className="text-white/20 text-xs mt-1">Your wealth, wisely managed</p>
          </div>
        </footer>
      </body>
    </html>
  );
}

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      className="px-4 py-2 rounded-lg text-sm text-cream/70 hover:text-cream hover:bg-white/5 transition-all duration-200"
    >
      {label}
    </a>
  );
}
