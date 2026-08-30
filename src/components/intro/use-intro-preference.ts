"use client";

import { useEffect, useState } from "react";

type Decision = {
  /** null until the browser has been checked (prevents a flash). */
  shouldPlay: boolean | null;
  reducedMotion: boolean;
};

/**
 * The camera intro fires on every fresh page load (per the site owner's
 * preference). It does NOT replay on client-side navigation because the root
 * layout — and therefore this gate — never unmounts during those. Disable it
 * entirely from the admin Settings screen (`intro_enabled`).
 */
export function useIntroPreference(introEnabled: boolean): Decision {
  const [shouldPlay, setShouldPlay] = useState<boolean | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    setShouldPlay(introEnabled);
  }, [introEnabled]);

  return { shouldPlay, reducedMotion };
}
