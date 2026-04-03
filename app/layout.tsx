import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "FlowAutomate Tickets — Live Seat Booking",
  description:
    "Book event tickets in real-time with live seat availability, reservation timers, and concurrency-safe selection.",
  keywords: ["ticket booking", "seat map", "event tickets", "live booking"],
  openGraph: {
    title: "FlowAutomate Tickets",
    description: "Live seat booking with real-time availability",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#080c14]">{children}</body>
    </html>
  );
}
