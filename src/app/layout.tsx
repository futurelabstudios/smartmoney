import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Smart Money by Futurelab Studios",
  description: "Your personal finance advisor with AI-powered insights. Craft with Futurelab Studios.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col relative overflow-x-hidden">
        <div className="orb w-96 h-96 bg-gold top-10 -left-48 animate-pulse-soft" />
        <div className="orb w-80 h-80 bg-emerald bottom-20 -right-40 animate-pulse-soft" style={{ animationDelay: '2s' }} />
        <div className="orb w-64 h-64 bg-sapphire top-1/2 left-1/3 animate-pulse-soft" style={{ animationDelay: '4s' }} />

        <header className="sticky top-0 z-50 glass border-b border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold to-gold-dark flex items-center justify-center shadow-lg">
                  <span className="text-navy font-bold text-lg" style={{ fontFamily: 'Cinzel, serif' }}>S</span>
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
