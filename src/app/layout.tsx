import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { PageTransitionProvider } from "@/components/PageTransitionProvider";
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
    default: "WE GO AGAIN — Editorial Showcase & Journal",
    template: "%s — WE GO AGAIN",
  },
  description:
    "An independent design & engineering journal exploring momentum, tactile interfaces, and quiet web architecture.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-zinc-950 text-zinc-100 selection:bg-zinc-100 selection:text-zinc-950">
        <PageTransitionProvider>{children}</PageTransitionProvider>
      </body>
    </html>
  );
}
