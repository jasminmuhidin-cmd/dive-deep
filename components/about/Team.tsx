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

const LINK =
  "underline underline-offset-4 decoration-white/30 transition-colors duration-500 hover:text-white hover:decoration-white";

export default function Team({ members, heading }: { members: TeamMember[]; heading: string }) {
  return (
    <div className="flex flex-1 flex-col justify-center py-6">
      {/* The particle stream ends by pooling against this heading (see FlowPath),
          so it sits outside the rising animation to keep its position stable. */}
      <div className="text-center">
        <div data-flow="invite" className="inline-block">
          <Surface>
            <h2 className={heading}>Our Team</h2>
          </Surface>
        </div>
      </div>

      <ul className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:mt-[min(4rem,6svh)] lg:grid-cols-4">
        {members.map((m, i) => (
          <li key={m.email}>
            <Surface delay={0.1 + 0.1 * i} className="flex flex-col items-center text-center">
              <div className="relative aspect-square w-full max-w-[13rem] lg:max-w-[min(13rem,26svh)]">
                <Image
                  src={m.photo}
                  alt={`Portrait of ${m.name}`}
                  width={244}
                  height={244}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>

              <h3 className="font-display mt-6 text-xl font-medium tracking-[-0.02em] text-white">{m.name}</h3>
              <p className="font-body mt-1 text-sm text-white/60">{m.degree}</p>

              <div className="font-body mt-4 flex flex-col items-center gap-1.5 text-[13px] text-white/75">
                <a href={`mailto:${m.email}`} className="break-all transition-colors duration-500 hover:text-white">
                  {m.email}
                </a>
                <a href={m.linkedin} target="_blank" rel="noopener noreferrer" className={LINK}>
                  LinkedIn
                </a>
                {m.website && (
                  <a href={m.website} target="_blank" rel="noopener noreferrer" className={LINK}>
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
