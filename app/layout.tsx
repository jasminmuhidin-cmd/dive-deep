import type { Metadata } from "next";
import { ViewTransition } from "react";
import "./globals.css";
import PageLoader from "@/components/loading/PageLoader";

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
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        {/* each route crossfades into the next as you move around the site */}
        <ViewTransition default="dive-page">{children}</ViewTransition>
        {/* the fish that swims while the first page gets ready */}
        <PageLoader />
      </body>
    </html>
  );
}
