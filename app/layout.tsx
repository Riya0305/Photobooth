import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { DM_Sans, Parisienne } from "next/font/google";
import { LACE_URL } from "@/lib/lace";
import "./globals.css";

const sign = Parisienne({ weight: "400", subsets: ["latin"], variable: "--font-sign" });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Booth for Two",
  description: "A photobooth for two people in two places. Take your four shots, send the link, and the strip prints with you side by side.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fdf1f4",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${sign.variable} ${body.variable}`}
      style={{ "--lace": `url("${LACE_URL}")` } as CSSProperties}
    >
      <body>
        <nav className="topnav" aria-label="Pages">
          <Link href="/">New booth</Link>
          <Link href="/gallery">Gallery</Link>
        </nav>
        <main className="stage">{children}</main>
      </body>
    </html>
  );
}
