"use client";

import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useCallbackRef } from "@/lib/utils/use-callback-ref";
import { playShutter, primeAudio } from "./shutter-sound";

export type IntroTexts = { focusing: string; enter: string };

const SOFT = [0.16, 1, 0.3, 1] as const;

export function IntroExperience({
  texts,
  soundEnabled,
  onDone,
}: {
  texts: IntroTexts;
  soundEnabled: boolean;
  onDone: () => void;
}) {
  const reveal = useMotionValue(0);
  const flash = useMotionValue(0);
  const eject = useMotionValue(0);
  const shake = useMotionValue(0);

  const camScale = useTransform(reveal, [0, 1], [0.94, 1]);
  const camRotate = useTransform(shake, [0, 0.2, 0.5, 1], [0, -1.6, 1.4, 0]);
  const camX = useTransform(shake, [0, 0.25, 0.6, 1], [0, -6, 5, 0]);
  const ejectY = useTransform(eject, [0, 1], ["0%", "80%"]);
  const flashGlow = useTransform(
    flash,
    [0, 1],
    ["0 0 0 rgba(255,255,255,0)", "0 0 70px 24px rgba(255,255,255,0.95)"],
  );

  const [armed, setArmed] = useState(false);
  const [muted, setMuted] = useState(!soundEnabled);
  const firedRef = useRef(false);
  const done = useCallbackRef(onDone);

  const fire = useCallbackRef((fast: boolean) => {
    if (firedRef.current) return;
    firedRef.current = true;
    setArmed(false);
    primeAudio();
    if (!muted) playShutter();

    animate(shake, 1, { duration: 0.4, ease: "easeOut" });
    animate(eject, 1, { duration: 0.9, ease: SOFT });
    animate(flash, 1, {
      duration: fast ? 0.05 : 0.08,
      ease: "easeOut",
      onComplete: () => {
        // the white fading away IS the reveal — the site is already mounted
        // behind this overlay, so hand off only once it's fully gone.
        animate(flash, 0, {
          duration: fast ? 0.4 : 0.55,
          ease: "easeInOut",
          onComplete: () => done(),
        });
      },
    });
  });

  useEffect(() => {
    const r = animate(reveal, 1, { duration: 0.55, ease: SOFT });
    const t1 = window.setTimeout(() => setArmed(true), 700);
    const t2 = window.setTimeout(() => fire(false), 8000);
    return () => {
      r.stop();
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [reveal, fire]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") fire(true);
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fire(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fire]);

  return (
    <button
      type="button"
      aria-label="Take the photo and enter"
      onClick={() => fire(false)}
      className="fixed inset-0 z-[100] flex select-none items-center justify-center overflow-hidden bg-[#050403]"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 46%, rgba(28,22,16,0.4), #050403 66%)",
        }}
      />

      <motion.div
        className="relative"
        style={{ opacity: reveal, scale: camScale, rotate: camRotate, x: camX }}
      >
        <div className="relative aspect-[5/4] w-[min(76vw,380px)] rounded-[30px] bg-gradient-to-b from-[#f6f1e6] to-[#d9d3c4] p-[6%] shadow-[0_40px_120px_rgba(0,0,0,0.7),inset_0_2px_0_rgba(255,255,255,0.7)]">
          <div
            className="absolute left-0 top-[14%] h-[72%] w-[8px] rounded-r"
            style={{
              background:
                "linear-gradient(#e5473b, #e5a13b 22%, #e7d13c 40%, #4fae5a 60%, #3f7fc4 80%, #7a55b8)",
            }}
          />

          <div className="flex items-start justify-between">
            <div className="h-7 w-9 rounded-[4px] bg-[#2a2620] shadow-inner" />
            <motion.div
              className="h-7 w-16 rounded-[5px] bg-[#c9c2b0]"
              style={{ boxShadow: flashGlow }}
            />
          </div>

          <div className="mt-[6%] flex justify-center">
            <div className="relative aspect-square w-[52%] rounded-full bg-gradient-to-b from-[#1a1712] to-[#0a0806] p-[8%] shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
              <div className="h-full w-full rounded-full bg-[#100e0b] p-[14%] shadow-[inset_0_0_18px_rgba(0,0,0,0.9)]">
                <div
                  className="h-full w-full rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle at 34% 28%, #2b6a63 0%, #0d211d 34%, #050c0a 66%, #020403 100%)",
                  }}
                >
                  <div
                    className="h-full w-full rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle at 32% 24%, rgba(246,239,224,0.5), transparent 40%)",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-[16%] right-[12%] h-6 w-6 rounded-full bg-[#c2452b] shadow-[0_2px_4px_rgba(0,0,0,0.4),inset_0_1px_1px_rgba(255,255,255,0.4)]" />
          <div className="absolute inset-x-[10%] bottom-[6%] h-[3px] rounded bg-[#2a2620]" />
        </div>

        <motion.div
          className="absolute inset-x-[16%] bottom-[3%] -z-10 h-[62%] rounded-[3px] bg-[#f6f1e6] shadow-[0_20px_40px_rgba(0,0,0,0.5)]"
          style={{ y: ejectY, opacity: eject }}
        >
          <div className="absolute inset-2 bottom-8 bg-[#0a0908]" />
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {armed && (
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-[16%] font-mono text-[0.7rem] uppercase tracking-[0.4em] text-paper"
            style={{ textShadow: "0 0 24px rgba(246,239,224,0.3)" }}
          >
            {texts.enter}
          </motion.span>
        )}
      </AnimatePresence>

      {armed && (
        <div className="absolute inset-x-0 bottom-9 flex items-center justify-center gap-7">
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              fire(true);
            }}
            className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-ash transition-colors hover:text-paper"
          >
            Skip intro
          </span>
          {soundEnabled && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                primeAudio();
                setMuted((m) => !m);
              }}
              className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-ash transition-colors hover:text-paper"
            >
              {muted ? "Sound off" : "Sound on"}
            </span>
          )}
        </div>
      )}

      <motion.div
        className="pointer-events-none absolute inset-0 bg-white"
        style={{ opacity: flash }}
      />
    </button>
  );
}
