import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

const geist = localFont({
  src: "../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2",
  display: "swap",
  weight: "100 900",
  variable: "--font-geist",
});

export const metadata: Metadata = {
  title: "AR Computers | Custom PCs, accessories & repairs in Lahore",
  description: "Explore computers and accessories, plan a PC build, or request a repair at AR Computers in Hafeez Center, Lahore.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={geist.variable}>
      <body>{children}</body>
    </html>
  );
}
