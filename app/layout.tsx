import type { Metadata } from "next";
import "./globals.css";
import Navbar from "./components/navbar";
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
        <Navbar />
        {children}
      </body>
    </html>
  );
}