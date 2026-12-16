import type { Metadata, Viewport } from "next";
import { Urbanist } from "next/font/google";
import "./globals.css";

const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "PageSpeed Pilot",
    template: "%s · PageSpeed Pilot",
  },
  description:
    "Track how fast your pages load, see what got slower after each release, and know what to fix first.",
  icons: { icon: "/brand/logo-symbol.svg" },
};

export const viewport: Viewport = {
  themeColor: "#f3f4f7",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${urbanist.variable} antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
