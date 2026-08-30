"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { IntroExperience } from "./intro-experience";
import { ReducedMotionIntro } from "./reduced-motion-intro";
import { useIntroPreference } from "./use-intro-preference";

export type IntroConfig = {
  enabled: boolean;
  focusingText: string;
  enterText: string;
  soundEnabled: boolean;
  heroImageUrl?: string | null;
};

/**
 * Sits above the (already server-rendered) site. Runs the camera intro on each
 * fresh load, then dissolves to reveal the page underneath.
 */
export function IntroGate({ config }: { config: IntroConfig }) {
  const { shouldPlay, reducedMotion } = useIntroPreference(config.enabled);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const showing = shouldPlay === true && visible;
    document.body.style.overflow = showing ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [shouldPlay, visible]);

  if (shouldPlay !== true) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          className="fixed inset-0 z-[100]"
        >
          {reducedMotion ? (
            <ReducedMotionIntro
              enterText={config.enterText}
              onDone={() => setVisible(false)}
            />
          ) : (
            <IntroExperience
              texts={{
                focusing: config.focusingText,
                enter: config.enterText,
              }}
              soundEnabled={config.soundEnabled}
              heroImageUrl={config.heroImageUrl}
              onDone={() => setVisible(false)}
            />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
