import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { DM_Sans, Limelight } from "next/font/google";
import "./globals.css";

const sign = Limelight({ weight: "400", subsets: ["latin"], variable: "--font-sign" });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Booth for Two",
  description: "A photobooth for two people in two places. Take your four shots, send the link, and the strip prints with you side by side.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#3f0710",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sign.variable} ${body.variable}`}>
      <body>
        <main className="stage">{children}</main>
      </body>
    </html>
  );
}
