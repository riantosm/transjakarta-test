import type { Transition, Variants } from "motion/react";

/** Preset animasi. Durasi pendek (150–200 ms) supaya terasa ringan; `MotionConfig` menghormati reduced motion. */

export const EASE_OUT: Transition = { duration: 0.18, ease: [0.16, 1, 0.3, 1] };

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: EASE_OUT },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};

export const popIn: Variants = {
  hidden: { opacity: 0, scale: 0.97, y: 8 },
  visible: { opacity: 1, scale: 1, y: 0, transition: EASE_OUT },
  exit: { opacity: 0, scale: 0.98, y: 4, transition: { duration: 0.12 } },
};
