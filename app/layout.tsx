import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bol Yaar — talk through exam stress",
  description:
    "Bol Yaar lets students talk through exam stress, then turns mood logs and journal vents into hidden stress patterns, coping nudges, and burnout warnings.",
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
