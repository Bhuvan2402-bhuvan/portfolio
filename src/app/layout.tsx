import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import InteractiveStars from "@/components/InteractiveStars";
import FloatingContact from "@/components/FloatingContact";
import { Analytics } from "@vercel/analytics/react";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bhuvana Mohan Chowdary | AI Enthusiast & ECE Student",
  description: "Portfolio of Bhuvana Mohan Chowdary - ECE Student at VVIT, AI Enthusiast, Digital Creator & Event Leader. Showcase of AI projects, leadership experience, automation, and photography.",
  keywords: [
    "Bhuvana Mohan Chowdary",
    "Bhuvana Mohan",
    "Bhuvana",
    "ECE VVIT",
    "AI Enthusiast India",
    "Digital Creator Guntur",
    "NSS VVIT",
    "Phonetastic Visions",
    "Electronics and Communication Engineer portfolio",
  ],
  authors: [{ name: "Bhuvana Mohan Chowdary" }],
  creator: "Bhuvana Mohan Chowdary",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://bhuvanamohan.dev",
    title: "Bhuvana Mohan Chowdary | AI Enthusiast & ECE Student",
    description: "Portfolio showcasing AI projects, leadership experience, digital creation, and photography.",
    siteName: "Bhuvana Mohan Chowdary Portfolio",
    images: [
      {
        url: "https://bhuvanamohan.dev/og-image.png",
        width: 1200,
        height: 630,
        alt: "Bhuvana Mohan Chowdary — AI Enthusiast, ECE Student & Digital Creator",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bhuvana Mohan Chowdary | AI Enthusiast & ECE Student",
    description: "Portfolio showcasing AI projects, leadership experience, digital creation, and photography.",
    creator: "@Bhuvan2402",
    images: ["https://bhuvanamohan.dev/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: "google52803530b39c12a5",
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} scroll-smooth`}>
      <body className="antialiased min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-x-hidden selection:bg-cyan-500/30 selection:text-cyan-300">
        {/* Background Layer */}
        <div className="fixed inset-0 -z-50 bg-slate-950" />
        <InteractiveStars />
        
        {/* Animated ambient background glows */}
        <div className="fixed top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full bg-cyan-500/10 blur-[160px] -z-40 animate-float-1" />
        <div className="fixed bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-indigo-500/10 blur-[160px] -z-40 animate-float-2" style={{ animationDelay: '-4s' }} />
        <div className="fixed top-[30%] left-[20%] w-[50%] h-[50%] rounded-full bg-cyan-500/5 blur-[160px] -z-40 animate-float-3" style={{ animationDelay: '-8s' }} />

        <div className="flex flex-col min-h-screen relative z-10">
          <Header />
          <main className="flex-grow">{children}</main>
          <Footer />
        </div>
        <FloatingContact />
        <Analytics />
      </body>
    </html>
  );
}
