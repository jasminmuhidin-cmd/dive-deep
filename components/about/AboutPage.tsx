"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useMotionValue } from "framer-motion";
import InstallationViewer from "@/components/installation-3d/InstallationViewer";
import OutlineLogo from "@/components/branding/OutlineLogo";
import DiveNav from "@/components/DiveNav";
import FlowPath from "@/components/about/FlowPath";
import GentleSnap from "@/components/about/GentleSnap";
import Features, { HEADING, type Exhibit } from "@/components/about/ExhibitPlates";
import { AmbientFlock } from "@/components/MobileApp/Boids";
import { FooterSubmarine } from "@/components/MobileApp/SurfaceSubmarine";
import { Surface } from "@/components/about/Surface";
import Team, { type TeamMember } from "@/components/about/Team";

// Matches the 3D scene's background so the landing melts into the page
const DEEP = "#05070c";

/** The three stations of the installation, in the order a visitor meets them. */
const EXHIBITS: Exhibit[] = [
  {
    id: "kiosk",
    title: "Find words for what weighs on you",
    body: [
      "You enter beneath translucent, flowing banners: waves of local and global social movements. Each carries a fragment rather than a whole story, enough to prompt reflection while leaving room for your own reading.",
      "At the kiosk, you anonymously write down something that worries you, why it matters and how heavy it feels. It prints as a sticker: yours to keep, or to add to a growing wall of shared concerns on your way out.",
    ],
    href: "/kiosk",
    cta: "Visit the kiosk",
  },
  {
    id: "projection",
    title: "Uncover the worries beneath the surface",
    body: [
      "Further in, water ripples across the walls and follows your every movement. Reach out and the surface parts to reveal a worry left by someone who stood there before you. Settle in, read and stay with these thoughts for as long as you like.",
    ],
    href: "/projection",
    cta: "Step into the water",
  },
  {
    id: "archive",
    title: "Return to the water whenever you need",
    body: [
      "On your way out, tap your phone on the glowing light and the water comes home with you. Online, you dive from the surface into the depths, opening the fish that drift past to read others\u2019 worries and leave a reply.",
      "On days when there feels like too much to care about, come back to find your concerns mirrored in your community, and a reminder that caring is worth the energy it takes.",
    ],
    href: "/",
    cta: "Enter the archive",
  },
];

const DEGREE = "B. Design (Interaction Design)";

const TEAM: TeamMember[] = [
  {
    name: "Grace Amarante",
    degree: DEGREE,
    email: "graceamaraante@gmail.com",
    photo: "/team/grace.png",
    linkedin: "https://www.linkedin.com/in/grace-amarante-921862341",
    website: "https://graceamarante.com",
  },
  {
    name: "Alyssa Bui",
    degree: DEGREE,
    email: "alyssa.tt.bui@gmail.com",
    photo: "/team/alyssa.png",
    linkedin: "https://www.linkedin.com/in/alyssatbui",
  },
  {
    name: "Saskia Morgan",
    degree: DEGREE,
    email: "saskiamorgan23@gmail.com",
    photo: "/team/saskia.png",
    linkedin: "https://www.linkedin.com/in/saskia-morgan-834537278",
  },
  {
    name: "Jasmin Muhidin",
    degree: DEGREE,
    email: "jasmin.muhidin@gmail.com",
    photo: "/team/jasmin.png",
    linkedin: "https://www.linkedin.com/in/jasminmuhidin",
  },
];

function Fish() {
  const colour = useMotionValue("rgb(195,209,228)");
  const opacity = useMotionValue(0.16);
  return <AmbientFlock colour={colour} opacity={opacity} />;
}

/** On wide screens the model's canvas runs up behind the nav, so zooming in never clips at the top. */
const BLEED_SVH = 8;
/** …and at rest the model is centred to the right of this share of the width, nearer the zoom
    buttons. The shift eases away as you zoom in, so a close-up fills the screen evenly. */
const BLEED_LEFT = 0.1;

function useWide() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return wide;
}

function Landing({ wide }: { wide: boolean }) {
  // Phones & tablets: logo and text stack above and below the model.
  // Wide screens: the model fills the screen, with the text laid over its left corners.
  return (
    <section
      id="surface"
      data-snap
      data-flow="hero"
      aria-label="3D model of the Dive Deep installation"
      className="relative flex min-h-[100svh] flex-col pt-[calc(env(safe-area-inset-top)+5.25rem)] lg:block lg:h-[100svh] lg:min-h-[640px] lg:pt-0"
    >
      {/* top-left: the wordmark and the problem it answers */}
      <div className="about-gutter pointer-events-none relative z-10 lg:absolute lg:inset-x-0 lg:top-[calc(env(safe-area-inset-top)+5.5rem)]">
        <div data-flow="intro" className="w-full max-w-[24rem] sm:max-w-[28rem] lg:w-[min(26vw,24rem)]">
          <Surface>
            <OutlineLogo tone="light" className="w-full" />
          </Surface>
          <Surface delay={0.2}>
            <p className="mt-5 font-body text-justify text-[0.95rem] leading-snug text-white/85 [hyphens:none] sm:text-base lg:mt-6 lg:text-sm xl:text-base">
              You care about what&rsquo;s happening in the world, but the constant stream of it online can leave
              you exhausted, disconnected and unsure how to help.
            </p>
          </Surface>
        </div>
      </div>

      {/* the model: in the flow on small screens, full-bleed on wide ones. There the canvas starts at
          the very top, behind the nav, but the model is framed below that strip (bleedTop). */}
      <div className="relative min-h-[52svh] flex-1 sm:min-h-[58svh] lg:absolute lg:inset-x-0 lg:top-0 lg:-bottom-[8svh] lg:min-h-0">
        <InstallationViewer
          embedded
          bleedTop={wide ? BLEED_SVH / (100 + BLEED_SVH) : 0}
          bleedLeft={wide ? BLEED_LEFT : 0}
        />
        {/* fade the model into the water below */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] lg:h-[38%]"
          style={{ background: `linear-gradient(to bottom, transparent, ${DEEP} 92%)` }}
        />
      </div>

      {/* bottom-left: what Dive Deep is */}
      <div className="about-gutter pointer-events-none relative z-10 pb-12 lg:absolute lg:inset-x-0 lg:bottom-0 lg:pb-14">
        <div data-flow="about" className="flex items-end justify-between gap-8">
          <Surface delay={0.35} className="w-full max-w-[24rem] sm:max-w-[28rem] lg:w-[min(26vw,24rem)]">
            <p className="font-body text-justify text-[0.95rem] leading-snug text-white/85 [hyphens:none] sm:text-base lg:text-sm xl:text-base">
              Dive Deep is an immersive, interactive installation that gives you space to voice your concerns about
              the world, meet the perspectives of others and recognise the care you share.
            </p>
          </Surface>
          <Surface delay={0.5} className="font-body hidden text-right text-xs leading-relaxed tracking-wide text-white/35 lg:block">
            <p>drag to look around</p>
            <p>pinch or use + / − to zoom</p>
          </Surface>
        </div>
      </div>
    </section>
  );
}

export default function AboutPage() {
  const wide = useWide();
  return (
    <main className="font-body relative min-h-screen overflow-x-clip text-[#e4e6e8]" style={{ background: DEEP }}>
      <DiveNav
        searchHref="/?search=1"
        tone="light"
        className="about-gutter absolute inset-x-0 top-[calc(env(safe-area-inset-top)+0.5rem)] z-30"
      />

      {/* a stream of particles flowing down the page, anchored to the data-flow markers below */}
      <FlowPath />
      {/* the same schools of fish that drift behind the archive */}
      <Fish />
      <GentleSnap />
      {/* film grain over everything, so the dark reads as depth rather than flat black */}
      <div aria-hidden className="about-grain pointer-events-none fixed inset-0 z-40" />

      <Landing wide={wide} />

      <div className="relative">
        {/* Light pooling in the water below the landing. Every field is fully
            transparent at its top edge, so there is no seam where the landing ends. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div
            className="absolute left-1/2 top-0 h-[150vh] w-[150vw] -translate-x-1/2"
            style={{ background: "radial-gradient(50% 50% at 50% 50%, rgba(90,166,196,0.09), rgba(90,166,196,0.03) 55%, transparent 100%)" }}
          />
          <div
            className="absolute left-[-20vw] top-[38%] h-[120vh] w-[90vw]"
            style={{ background: "radial-gradient(50% 50% at 50% 50%, rgba(60,140,170,0.07), transparent 100%)" }}
          />
          <div
            className="absolute right-[-25vw] top-[62%] h-[120vh] w-[90vw]"
            style={{ background: "radial-gradient(50% 50% at 50% 50%, rgba(96,179,204,0.06), transparent 100%)" }}
          />
          <div
            className="absolute bottom-0 left-1/2 h-[80vh] w-[120vw] -translate-x-1/2"
            style={{ background: "radial-gradient(50% 60% at 50% 100%, rgba(143,211,255,0.06), transparent 100%)" }}
          />
        </div>

        <div className="relative z-10">
          {/* ── Intent: one centred statement, a screen of its own ─────── */}
          <section
            id="intent"
            data-snap
            data-flow="intent"
            aria-label="Intent"
            className="about-gutter flex min-h-[100svh] items-center justify-center py-20"
          >
            {/* one statement, set in the page's heading style */}
            <Surface className="text-center">
              <p className="font-body max-w-[40ch] text-[clamp(1.35rem,2.1vw,1.9rem)] leading-[1.3] text-white">
                Beneath the surface, everyone is carrying something. Share yours, and a thought becomes a ripple.
                Together, we make waves of change.
              </p>
            </Surface>
          </section>

          {/* ── The three stations, held in place while they scroll past ── */}
          <Features exhibits={EXHIBITS} />

          {/* ── Team ──────────────────────────────────────────────────── */}
          <section
            id="team"
            data-snap
            aria-label="Our team"
            className="about-gutter flex min-h-[100svh] flex-col py-24"
          >
            <Team members={TEAM} heading={HEADING} />
          </section>

          {/* ── Footer: the submarine waits here to carry you back up ──── */}
          <footer
            className="about-gutter flex justify-center pb-[calc(env(safe-area-inset-bottom)+2.5rem)] pt-4 font-body text-sm text-white/80"
            style={{ "--fish": "#c3d1e4" } as CSSProperties}
          >
            <FooterSubmarine />
          </footer>
        </div>
      </div>
    </main>
  );
}
