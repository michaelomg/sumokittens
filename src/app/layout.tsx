import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sumo Kittens - Daily Adventures for Kids",
  description:
    "Join Mochi, Boba, Daisy, Thunder, and Sensei Whiskers on daily adventures in Pawsville! A new kid-friendly story every day with beautiful illustrations and life lessons.",
  openGraph: {
    title: "Sumo Kittens - Daily Adventures for Kids",
    description:
      "A new kid-friendly adventure story every day about sumo wrestler kittens learning life lessons.",
    type: "website",
  },
};

function Header() {
  return (
    <header className="sticky top-0 z-50 bg-[var(--background)]/90 backdrop-blur-md border-b-4 border-[var(--primary-light)]">
      <nav className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <span className="text-4xl group-hover:scale-110 transition-transform">
            🐱
          </span>
          <div>
            <h1 className="font-heading text-2xl font-bold text-[var(--primary)] leading-none">
              Sumo Kittens
            </h1>
            <p className="text-xs text-[var(--foreground)]/60 font-medium">
              Daily Adventures
            </p>
          </div>
        </Link>
        <div className="flex gap-6">
          <Link
            href="/"
            className="font-heading text-lg font-semibold text-[var(--foreground)]/70 hover:text-[var(--primary)] transition-colors"
          >
            Stories
          </Link>
          <Link
            href="/characters"
            className="font-heading text-lg font-semibold text-[var(--foreground)]/70 hover:text-[var(--primary)] transition-colors"
          >
            Characters
          </Link>
        </div>
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-16 border-t-4 border-[var(--primary-light)] bg-[var(--primary)]/5">
      <div className="max-w-5xl mx-auto px-4 py-8 text-center">
        <p className="font-heading text-xl text-[var(--primary)] mb-2">
          🐱 Sumo Kittens 🐱
        </p>
        <p className="text-sm text-[var(--foreground)]/50">
          A new adventure every day! Stories generated with love via 0G Compute
          Network.
        </p>
        <p className="text-xs text-[var(--foreground)]/30 mt-4">
          Made for curious kids and the young at heart.
        </p>
      </div>
    </footer>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="paw-bg min-h-screen antialiased">
        <Header />
        <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
