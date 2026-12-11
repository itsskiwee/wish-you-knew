import type { Metadata, Viewport } from "next";
import { Archivo, Martian_Mono } from "next/font/google";
import "./globals.css";

const display = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
const mono = Martian_Mono({ variable: "--font-martian", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Wish You Knew",
  description: "Things people wish they'd known sooner, and things they never said out loud. Flip through them, then leave one.",
};

export const viewport: Viewport = { themeColor: "#0d0d0d" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable} antialiased`}>
      <body className="overflow-hidden bg-[#0d0d0d] font-display">{children}</body>
    </html>
  );
}
