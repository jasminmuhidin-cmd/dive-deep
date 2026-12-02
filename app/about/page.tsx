import type { Metadata, Viewport } from "next";
import AboutPage from "@/components/about/AboutPage";

export const metadata: Metadata = {
  title: "dive deep · about",
  description:
    "Dive Deep is an interactive installation that invites young adults to reflect on social issues, anonymously share their concerns and encounter the perspectives of others.",
};

export const viewport: Viewport = {
  themeColor: "#05070c",
  viewportFit: "cover",
};

export default function About() {
  return <AboutPage />;
}
