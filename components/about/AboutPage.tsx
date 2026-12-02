"use client";

import Link from "next/link";
import InstallationViewer from "@/components/installation-3d/InstallationViewer";
import OutlineLogo from "@/components/branding/OutlineLogo";
import DiveNav from "@/components/DiveNav";
import FlowPath from "@/components/about/FlowPath";
import ExhibitPlates, { type Exhibit } from "@/components/about/ExhibitPlates";
import GentleSnap from "@/components/about/GentleSnap";
import DepthGauge, { type GaugeStop } from "@/components/about/DepthGauge";
import { Rule, Surface } from "@/components/about/Surface";
import Team, { type TeamMember } from "@/components/about/Team";

// Matches the 3D scene's background so the hero melts into the page
const DEEP = "#05070c";

/** The three stations of the installation, in the order a visitor meets them. */
const EXHIBITS: Exhibit[] = [
  {
    id: "kiosk",
    verb: "Share",
    body: "Participants submit a personal concern through a kiosk, receive a printed artefact and release it into a shared collection of thoughts.",
    href: "/kiosk",
    cta: "Visit the kiosk",
    // image: "/about/kiosk.jpg",
    // imageAlt: "A visitor typing at the Dive Deep kiosk as a receipt prints",
    aspect: "4 / 5",
  },
  {
    id: "projection",
    verb: "Uncover",
    body: "Through touch and movement, they uncover others’ thoughts concealed beneath an interactive water visualisation.",
    href: "/projection",
    cta: "Step into the water",
    // image: "/about/projection.jpg",
    // imageAlt: "Projected water rippling around a visitor’s silhouette",
    aspect: "16 / 10",
  },
  {
    id: "archive",
    verb: "Revisit",
    body: "An accompanying digital archive allows them to revisit these perspectives in their own time, beyond the installation.",
    href: "/",
    cta: "Enter the archive",
    // image: "/about/archive.jpg",
    // imageAlt: "The Dive Deep archive open on a phone",
    aspect: "4 / 5",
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

const STOPS: GaugeStop[] = [
  { id: "surface", label: "Surface" },
  { id: "intent", label: "Intent" },
  { id: "kiosk", label: "Share" },
  { id: "projection", label: "Uncover" },
  { id: "archive", label: "Revisit" },
];

export default function AboutPage({ className = "" }: { className?: string }) {
  return (
    <main className={`${className} relative min-h-screen overflow-x-clip text-[#e4e6e8]`} style={{ background: DEEP }}>
      <DiveNav
        searchHref="/?search=1"
        tone="light"
        className="absolute left-[calc(env(safe-area-inset-left)+1.5rem)] right-[calc(env(safe-area-inset-right)+1.5rem)] top-[calc(env(safe-area-inset-top)+0.5rem)] z-30"
      />

      {/* a stream of particles flowing down the page, anchored to the data-flow markers below */}
      <FlowPath />
      <DepthGauge stops={STOPS} />
      <GentleSnap />
      {/* film grain over everything, so the dark reads as depth rather than flat black */}
      <div aria-hidden className="about-grain pointer-events-none fixed inset-0 z-40" />

      {/* ── Landing: the installation ─────────────────────────────── */}
      {/* Phones & tablets: logo and text stack above and below the model.
          Wide screens: the model fills the screen, centred, with the text laid over its left corners. */}
      <section
        id="surface"
        data-snap
        className="relative flex min-h-[100svh] flex-col pt-[calc(env(safe-area-inset-top)+4rem)] lg:block lg:h-[100svh] lg:min-h-[640px] lg:pt-0"
        aria-label="3D model of the Dive Deep installation"
        data-flow="hero"
      >
        {/* top-left: the wordmark and the problem it answers */}
        <div className="pointer-events-none relative z-10 px-[calc(env(safe-area-inset-left)+1.5rem)] sm:px-[calc(env(safe-area-inset-left)+2rem)] lg:absolute lg:left-0 lg:top-[calc(env(safe-area-inset-top)+4.5rem)] lg:px-0 lg:pl-[calc(env(safe-area-inset-left)+2rem)]">
          <div data-flow="intro" className="w-full max-w-[24rem] sm:max-w-[28rem] lg:w-[min(26vw,24rem)]">
            <Surface>
              <OutlineLogo tone="light" className="w-full" />
            </Surface>
            <Surface delay={0.2}>
              <p className="mt-5 text-justify text-[0.95rem] leading-snug text-white/85 [hyphens:auto] sm:text-base lg:mt-6 lg:text-sm xl:text-base">
                Young adults care about social issues, but constant digital exposure can lead to emotional fatigue,
                disconnection and uncertainty about how to participate.
              </p>
            </Surface>
          </div>
        </div>

        {/* the model: in the flow on small screens, full-bleed and centred on wide ones */}
        <div className="relative min-h-[52svh] flex-1 sm:min-h-[58svh] lg:absolute lg:inset-x-0 lg:top-[8svh] lg:-bottom-[8svh] lg:min-h-0">
          <InstallationViewer embedded />
          {/* fade the model into the page below */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] lg:h-[38%]"
            style={{ background: `linear-gradient(to bottom, transparent, ${DEEP} 92%)` }}
          />
        </div>

        {/* bottom-left: what Dive Deep is */}
        <div className="pointer-events-none relative z-10 px-[calc(env(safe-area-inset-left)+1.5rem)] pb-12 sm:px-[calc(env(safe-area-inset-left)+2rem)] lg:absolute lg:inset-x-0 lg:bottom-0 lg:pb-14 lg:pr-[calc(env(safe-area-inset-right)+2rem)]">
          <div data-flow="about" className="flex items-end justify-between gap-8">
            <Surface delay={0.35} className="w-full max-w-[24rem] sm:max-w-[28rem] lg:w-[min(26vw,24rem)]">
              <p className="text-justify text-[0.95rem] leading-snug text-white/85 [hyphens:auto] sm:text-base lg:text-sm xl:text-base">
                Dive Deep is an immersive, interactive installation that creates space for young adults to express
                their concerns about the world, engage with others&rsquo; perspectives and recognise the care they
                share.
              </p>
            </Surface>
            <Surface delay={0.5} className="hidden text-right text-xs leading-relaxed tracking-wide text-white/35 lg:block">
              <p>drag to look around</p>
              <p>pinch or use + / − to zoom</p>
            </Surface>
          </div>
        </div>

      </section>

      {/* a long stretch of open water, so the landing is fully out of view before the intent arrives */}
      <div aria-hidden className="h-[45svh]" />

      <div className="relative">
        {/* Light pooling in the water below the hero. Every field is fully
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

        <div className="relative z-10 mx-auto max-w-6xl px-6 sm:px-12">
          {/* ── Intent ────────────────────────────────────────────────── */}
          <section
            id="intent"
            aria-label="Intent"
            data-snap
            data-flow="intent"
            className="flex min-h-[100svh] flex-col items-center justify-center py-24 text-center"
          >
            <Surface>
              <p className="mx-auto max-w-2xl text-lg leading-[1.85] text-white/70 sm:text-xl">
                Drawing on the embodied, collective and socially visible qualities of traditional activism, Dive Deep
                offers an accessible starting point for participation. Its calming and self-directed approach
                prioritises autonomy and emotional comfort, inviting engagement without the pressures of public
                advocacy or immediate commitment.
              </p>
            </Surface>
          </section>

          {/* ── The three stations ────────────────────────────────────── */}
          <section data-flow="experience" aria-label="The experience">
            <ExhibitPlates exhibits={EXHIBITS} />
          </section>

          {/* ── Invitation ────────────────────────────────────────────── */}
          <section data-snap className="flex min-h-[100svh] flex-col items-center justify-center py-32 text-center">
            <Surface>
              <p className="mx-auto mb-14 max-w-xl text-2xl font-light leading-[1.5] text-white/85 sm:text-3xl">
                The thoughts stay in the water. Revisit them in your own time.
              </p>
            </Surface>
            <Surface delay={0.15}>
              <Link
                href="/"
                data-flow="invite"
                className="group relative isolate inline-flex items-center gap-4 overflow-hidden rounded-full border border-[#8fd3ff]/30 px-9 py-4 text-sm uppercase tracking-[0.18em] text-white/85 transition-colors duration-700 hover:border-[#8fd3ff]/70 hover:text-white"
              >
                <span
                  aria-hidden
                  className="absolute inset-0 -z-10 scale-0 rounded-full bg-[#8fd3ff]/[0.08] transition-transform duration-[900ms] ease-out group-hover:scale-100"
                />
                Enter the archive
                <span aria-hidden className="transition-transform duration-700 group-hover:translate-y-1">
                  ↓
                </span>
              </Link>
            </Surface>
          </section>

          {/* ── Team ──────────────────────────────────────────────────── */}
          <section id="team" aria-label="Our team" className="py-32">
            <Team members={TEAM} />
          </section>
        </div>

        <footer className="relative z-10 mx-auto max-w-6xl px-6 pb-10 sm:px-12">
          <Rule />
          <div className="flex flex-col items-center justify-between gap-6 pt-8 text-[0.66rem] uppercase tracking-[0.3em] text-white/30 sm:flex-row">
            <span>dive deep</span>
            <ul className="flex gap-8">
              {EXHIBITS.map((ex) => (
                <li key={ex.id}>
                  <Link href={ex.href} className="transition-colors duration-500 hover:text-white/80">
                    {ex.id}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </footer>
      </div>
    </main>
  );
}
