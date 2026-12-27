import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import NavBar from "@/components/NavBar";
import Providers from "@/components/Providers";
import { STUDENT } from "@/lib/student";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Campus Study Rooms", template: "%s | Campus Study Rooms" },
  description: "Find and book a study room on campus.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Providers>
          <NavBar />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">{children}</main>
        </Providers>
        <footer className="border-t border-line bg-white">
          <p className="mx-auto max-w-5xl px-4 py-5 text-sm text-muted sm:px-6">
            {STUDENT.name} · <span className="font-mono">{STUDENT.regNo}</span> · CSC337 Lab Final
          </p>
        </footer>
      </body>
    </html>
  );
}
