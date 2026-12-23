import type { Metadata } from "next";
import "./globals.css";
import AppChrome from "./components/AppChrome";
import { Manrope, Teko } from "next/font/google";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-navbar", display: "swap" });
const teko = Teko({ subsets: ["latin"], variable: "--font-sports", display: "swap", weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "Colombo Beacon",
  description: "Navigation Towards Destination",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${teko.variable}`}>
        <AppChrome />
        {children}
      </body>
    </html>
  );
}