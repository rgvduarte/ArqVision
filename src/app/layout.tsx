import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ArqVision — Immersive architecture, in minutes",
  description:
    "Upload a BIM or 3D model and instantly explore it in the browser, on mobile, or in Meta Quest 3 VR. The easiest way to turn architecture into immersive experience.",
  keywords: ["BIM", "architecture", "VR", "Meta Quest", "IFC", "3D walkthrough", "real estate"],
};

export const viewport: Viewport = {
  themeColor: "#06070b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable} dark`}>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
