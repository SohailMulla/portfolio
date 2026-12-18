import type { Metadata, Viewport } from "next";
import { Anton, Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import SiteNav from "@/components/SiteNav";
import { profile } from "@/lib/content";

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sohail Mulla — Software Engineer",
  description:
    "Sohail Mulla — Computer Science & Engineering student building full-stack web apps, IoT systems and browser games. React, Next.js, MongoDB, Supabase, ESP32.",
  applicationName: "Sohail Mulla",
  authors: [{ name: profile.name, url: profile.github }],
  keywords: [
    "Sohail Mulla",
    "software engineer",
    "web developer",
    "React",
    "Next.js",
    "Three.js",
    "Mumbai",
    "Thane",
  ],
  openGraph: {
    title: "Sohail Mulla — Software Engineer",
    description:
      "Full-stack web apps, IoT systems and browser games. Built with Next.js, TypeScript and Three.js.",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sohail Mulla — Software Engineer",
    description:
      "Full-stack web apps, IoT systems and browser games. Built with Next.js, TypeScript and Three.js.",
  },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#07080a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${anton.variable} ${instrumentSerif.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <a className="skip" href="#work">
          Skip to work
        </a>
        <div className="grain" aria-hidden="true" />
        <SiteNav />
        {children}
        <noscript>
          {/* Scroll reveals start hidden; without JS they must stay visible. */}
          <style>{`.reveal{opacity:1 !important;transform:none !important}`}</style>
        </noscript>
      </body>
    </html>
  );
}
