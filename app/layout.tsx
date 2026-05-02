import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";

import "@/lib/env";
import "./globals.css";
import { SonnerToaster } from "@/components/ui/sonner";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "QSTP Radar",
  description: "Portfolio monitoring and amplification",
};

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/startups", label: "Startups" },
  { href: "/review-cards", label: "Review Cards" },
  { href: "/agents", label: "Agents" },
  { href: "/content-studio", label: "Content Studio" },
];

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-background font-sans text-foreground antialiased`}
      >
        <div className="grid min-h-screen md:grid-cols-[240px_1fr]">
          <aside className="border-r bg-muted/30 p-4">
            <p className="mb-4 text-sm font-semibold tracking-wide">QSTP Radar</p>
            <nav className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  className="rounded-md px-3 py-2 text-sm hover:bg-accent"
                  href={item.href}
                  key={item.href}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
          <main className="p-6">
            {children}
            <SonnerToaster />
          </main>
        </div>
      </body>
    </html>
  );
}
