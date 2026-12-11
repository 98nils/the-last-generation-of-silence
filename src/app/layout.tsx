import type { Metadata, Viewport } from "next";
import { Bitcount_Prop_Single, Mona_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

// Fonts are self-hosted at build time by next/font (no runtime request to Google).
// Title face: Bitcount Prop Single, a pixel grid typeface, used light (300) for the large titles only.
const bitcount = Bitcount_Prop_Single({
  variable: "--font-bitcount",
  subsets: ["latin", "latin-ext"],
  weight: "300",
});

// Every other text (headings, body, counters) is Mona Sans, a variable face.
const monaSans = Mona_Sans({
  variable: "--font-mona-sans",
  subsets: ["latin", "latin-ext"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "SILENCE — The World of Sound",
  description:
    "An interactive exploration of sound environments and their effects on the human body, mental health and everyday life.",
};

export const viewport: Viewport = {
  themeColor: "#E6EFF7",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${bitcount.variable} ${monaSans.variable} ${plexMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
