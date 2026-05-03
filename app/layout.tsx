import type { Metadata } from "next";
import localFont from "next/font/local";

import "@/lib/env";
import "./globals.css";
import { SonnerToaster } from "@/components/ui/sonner";
import { AppShell } from "@/components/intel/app-shell";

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
  title: "QSTP Intel Ops",
  description: "Enterprise news intelligence and validation operations",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen bg-background font-sans text-foreground antialiased`}
      >
        <AppShell>
          {children}
          <SonnerToaster />
        </AppShell>
      </body>
    </html>
  );
}
