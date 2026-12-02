"use client";

import { motion, useReducedMotion } from "framer-motion";
import { createContext, useContext, type ReactNode } from "react";

/**
 * Inside a Deck panel this holds whether the panel is on screen, so its text
 * rises in each time the panel arrives. Outside a panel it is null.
 */
export const PanelContext = createContext<boolean | null>(null);

const HIDDEN = { opacity: 0, y: 24, filter: "blur(6px)" };
const SHOWN = { opacity: 1, y: 0, filter: "blur(0px)" };
const EASE = [0.16, 1, 0.3, 1] as const;

/** Text rising gently out of the dark as its panel (or, outside a panel, the viewport) reaches it. */
export function Surface({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const still = useReducedMotion();
  const active = useContext(PanelContext);

  if (active !== null) {
    return (
      <motion.div
        className={className}
        initial={still ? false : HIDDEN}
        animate={active || still ? SHOWN : HIDDEN}
        transition={active ? { duration: 1.6, delay: 0.2 + delay, ease: EASE } : { duration: 0.6 }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      initial={still ? false : HIDDEN}
      whileInView={SHOWN}
      viewport={{ once: true, margin: "-12% 0px" }}
      transition={{ duration: 1.6, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}
