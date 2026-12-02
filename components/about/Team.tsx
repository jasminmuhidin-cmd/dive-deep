"use client";

import Image from "next/image";
import { Surface } from "@/components/about/Surface";

export type TeamMember = {
  name: string;
  degree: string;
  email: string;
  photo: string;
  linkedin: string;
  website?: string;
};

/** Strip the protocol so links read the way they're printed in the mockup. */
const pretty = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

export default function Team({ members }: { members: TeamMember[] }) {
  return (
    <div>
      <Surface>
        <h2 className="mb-16 font-sans text-3xl font-light text-white/90 sm:mb-20 sm:text-4xl">Our Team</h2>
      </Surface>

      <ul className="grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
        {members.map((m, i) => (
          <li key={m.email}>
            <Surface delay={0.12 * i} className="flex flex-col items-center text-center">
              {/* portrait */}
              <div className="relative aspect-square w-full max-w-[15rem] rounded-full">
                <Image
                  src={m.photo}
                  alt={`Portrait of ${m.name}`}
                  width={244}
                  height={244}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>

              <h3 className="team-name mt-8 text-2xl tracking-[0.12em] text-white sm:text-[1.7rem]">{m.name}</h3>
              <p className="mt-3 max-w-[14rem] font-sans text-base font-semibold leading-snug text-white/90">
                {m.degree}
              </p>

              <div className="mt-6 flex flex-col items-center gap-3 font-sans text-sm text-white/75">
                <a href={`mailto:${m.email}`} className="break-all transition-colors duration-500 hover:text-white">
                  {m.email}
                </a>
                <a
                  href={m.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="max-w-[14rem] break-all underline underline-offset-4 decoration-white/40 transition-colors duration-500 hover:text-white hover:decoration-white"
                >
                  LinkedIn
                </a>
                {m.website && (
                  <a
                    href={m.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 decoration-white/40 transition-colors duration-500 hover:text-white hover:decoration-white"
                  >
                    {pretty(m.website)}
                  </a>
                )}
              </div>
            </Surface>
          </li>
        ))}
      </ul>
    </div>
  );
}
