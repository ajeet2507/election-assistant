import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "VoteSmart AI – Election Assistant",
    template: "%s | VoteSmart AI",
  },
  description: "Your AI-powered election assistant. Find polling booths, get voting information, track election updates, and make informed decisions with VoteSmart AI.",
  keywords: ["election assistant", "AI voting guide", "polling booth locator", "election updates India", "voter information"],
  authors: [{ name: "VoteSmart" }],
  creator: "VoteSmart AI",
  openGraph: {
    title: "VoteSmart AI – Election Assistant",
    description: "AI-powered election assistant to help you vote smart.",
    type: "website",
    locale: "en_IN",
  },
  robots: {
    index: true,
    follow: true,
  },
};

import { AuthProvider } from "@/app/context/AuthContext";
import { LanguageProvider } from "@/app/context/LanguageContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <LanguageProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
