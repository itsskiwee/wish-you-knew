import type { Metadata, Viewport } from "next";
import { Archivo, Instrument_Serif, Martian_Mono } from "next/font/google";
import "./globals.css";

const display = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
const mono = Martian_Mono({ variable: "--font-martian", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "Wish You Knew",
  description: "Anonymous notes from people who learned it the hard way. Read what they wish they'd known sooner, then leave one.",
};

export const viewport: Viewport = { themeColor: "#0d0d0d" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable} ${serif.variable} antialiased`}>
      <body className="overflow-hidden bg-[#0d0d0d] font-display">{children}</body>
    </html>
  );
}
