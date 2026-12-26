import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Deewar Bolti Hai — a house you can ask",
  description:
    "Pre-plaster wall photos + the mistri's voice notes, queryable years later. Powered by Sarvam AI.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="hi">
      <body>{children}</body>
    </html>
  );
}
