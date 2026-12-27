import type { Metadata } from "next";
import { Overpass, Overpass_Mono } from "next/font/google";
import NavBar from "@/components/NavBar";
import Providers from "@/components/Providers";
import { STUDENT } from "@/lib/student";
import "./globals.css";

// Overpass is drawn from the lettering on highway signs.
const sans = Overpass({ variable: "--font-overpass", subsets: ["latin"] });
const mono = Overpass_Mono({ variable: "--font-overpass-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Campus Study Rooms", template: "%s | Campus Study Rooms" },
  description: "Find and book a study room on campus.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:p-3">Skip to content</a>
        <Providers>
          <NavBar />
          <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">{children}</main>
        </Providers>
        <footer className="bg-ink text-white">
          <p className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
            {STUDENT.name}, <span className="font-mono">{STUDENT.regNo}</span>. CSC337 Lab Final.
          </p>
        </footer>
      </body>
    </html>
  );
}
