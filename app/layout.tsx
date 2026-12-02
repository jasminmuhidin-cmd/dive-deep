import type { Metadata } from "next";
import { ViewTransition } from "react";
import { Geist } from "next/font/google";
import "./globals.css";
import PageLoader from "@/components/loading/PageLoader";

/* the about page's headings: a clean geometric sans, self-hosted by next/font */
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });

export const metadata: Metadata = {
  title: "dive deep",
  description:
    "Don't just skim the surface. Dive through what people carry, and add your own ripple — an interactive installation about care.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full">
        {/* each route crossfades into the next as you move around the site */}
        <ViewTransition default="dive-page">{children}</ViewTransition>
        {/* the fish that swims while the first page gets ready */}
        <PageLoader />
      </body>
    </html>
  );
}
