import type { Metadata, Viewport } from "next";
import { Mukta, Noto_Sans_Devanagari, Noto_Sans_Oriya, Yatra_One } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n";
import { NavBar } from "@/components/language-switcher";

// Yatra One is drawn after the hand-painted signs of Mumbai's local trains.
const sign = Yatra_One({ weight: "400", subsets: ["devanagari", "latin"], variable: "--font-sign" });
const text = Mukta({ weight: ["400", "500", "600"], subsets: ["devanagari", "latin"], variable: "--font-text" });
const devanagari = Noto_Sans_Devanagari({ weight: ["400","600"], subsets: ["devanagari"], variable: "--font-devanagari", preload: false });
// Neither of the two above has Odia letters.
const odia = Noto_Sans_Oriya({ weight: ["400", "600"], subsets: ["oriya"], variable: "--font-odia", preload: false });

export const metadata: Metadata = {
  title: "Deewar Bolti Hai — a house you can ask",
  description:
    "Pre-plaster wall photos + the mistri's voice notes, queryable years later. Powered by Sarvam AI.",
};

export const viewport: Viewport = { themeColor: "#a9dcd8" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="hi" className={`${sign.variable} ${text.variable} ${odia.variable} ${devanagari.variable}`}>
      <body><LanguageProvider><NavBar />{children}</LanguageProvider></body>
    </html>
  );
}
