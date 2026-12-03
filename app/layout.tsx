import type { Metadata } from "next";
import "./globals.css";
import AppChrome from "./components/AppChrome";
import { Manrope } from "next/font/google";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-navbar", display: "swap" });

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
      <body className={manrope.variable}>
        <AppChrome />
        {children}
      </body>
    </html>
  );
}