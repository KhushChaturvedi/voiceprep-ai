import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { FloatingBlobs } from "@/components/FloatingBlobs";
import { PageTransition } from "@/components/PageTransition";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VoicePrep AI - AI Mock Interviewer",
  description:
    "Practice technical, HR, and behavioral interviews with AI feedback and voice input.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full overflow-x-hidden bg-[#0a0a0a] font-sans text-white">
        <FloatingBlobs />
        <PageTransition>{children}</PageTransition>
      </body>
    </html>
  );
}