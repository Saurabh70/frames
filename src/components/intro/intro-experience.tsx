"use client";

import {
  animate,
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useCallbackRef } from "@/lib/utils/use-callback-ref";
import { playShutter, primeAudio } from "./shutter-sound";

export type IntroTexts = { focusing: string; enter: string };
type Phase = "camera" | "flash" | "photo" | "out";

const SOFT = [0.16, 1, 0.3, 1] as const;

export function IntroExperience({
  texts,
  soundEnabled,
  heroImageUrl,
  onDone,
}: {
  texts: IntroTexts;
  soundEnabled: boolean;
  heroImageUrl?: string | null;
  onDone: () => void;
}) {
  const reveal = useMotionValue(0);
  const shake = useMotionValue(0);
  const eject = useMotionValue(0);
  const burst = useMotionValue(0); // flash bloom 0 -> 1
  const develop = useMotionValue(0); // instant-photo develops 0 -> 1

  const camScale = useTransform(reveal, [0, 1], [0.94, 1]);
  const camRotate = useTransform(shake, [0, 0.2, 0.5, 1], [0, -1.6, 1.4, 0]);
  const camX = useTransform(shake, [0, 0.25, 0.6, 1], [0, -6, 5, 0]);
  const ejectY = useTransform(eject, [0, 1], ["0%", "80%"]);
  const flashGlow = useTransform(
    burst,
    [0, 0.4, 1],
    [
      "0 0 0 rgba(255,255,255,0)",
      "0 0 90px 30px rgba(255,255,255,0.98)",
      "0 0 0 rgba(255,255,255,0)",
    ],
  );

  const burstScale = useTransform(burst, [0, 1], [0.15, 3.4]);
  const burstOpacity = useTransform(burst, [0, 0.5, 1], [0, 1, 1]);
  const devBrightness = useTransform(develop, [0, 1], [2, 1]);
  const devContrast = useTransform(develop, [0, 1], [0.5, 1]);
  const devSaturate = useTransform(develop, [0, 1], [0.1, 1]);
  const photoFilter = useMotionTemplate`brightness(${devBrightness}) contrast(${devContrast}) saturate(${devSaturate})`;
  const veilOpacity = useTransform(develop, [0, 1], [0.92, 0]);
  const photoScale = useTransform(develop, [0, 1], [1.09, 1]);

  const [phase, setPhase] = useState<Phase>("camera");
  const [armed, setArmed] = useState(false);
  const [muted, setMuted] = useState(!soundEnabled);
  const firedRef = useRef(false);
  const done = useCallbackRef(onDone);

  // preload the welcome photo so it never pops in half-drawn
  useEffect(() => {
    if (!heroImageUrl) return;
    const img = new window.Image();
    img.src = heroImageUrl;
  }, [heroImageUrl]);

  const leave = useCallbackRef(() => {
    setPhase("out");
    animate(develop, 1.14, { duration: 0.45, ease: "easeIn" });
    window.setTimeout(() => done(), 380);
  });

  const fire = useCallbackRef(() => {
    if (firedRef.current) return;
    firedRef.current = true;
    setArmed(false);
    primeAudio();
    if (!muted) playShutter();

    animate(shake, 1, { duration: 0.4, ease: "easeOut" });
    animate(eject, 1, { duration: 0.9, ease: SOFT });

    setPhase("flash");
    animate(burst, 1, {
      duration: 0.26,
      ease: "easeOut",
      onComplete: () => {
        setPhase("photo");
        // the bloom recedes as the instant photo develops beneath it
        animate(burst, 0, { duration: 0.6, ease: "easeInOut" });
        animate(develop, 1, { duration: 1.25, ease: SOFT });
      },
    });
    // hold on the welcome photo, then drift into the wall
    window.setTimeout(() => {
      if (!firedRef.current) return;
      if (phaseRef.current === "photo") leave();
    }, 3400);
  });

  // keep a ref of phase for the delayed auto-advance
  const phaseRef = useRef<Phase>("camera");
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const r = animate(reveal, 1, { duration: 0.55, ease: SOFT });
    const t1 = window.setTimeout(() => setArmed(true), 700);
    const t2 = window.setTimeout(() => {
      if (phaseRef.current === "camera") fire();
    }, 9000);
    return () => {
      r.stop();
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [reveal, fire]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (phaseRef.current === "photo") leave();
        else done();
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (phaseRef.current === "camera") fire();
        else if (phaseRef.current === "photo") leave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fire, leave, done]);

  const handleClick = () => {
    if (phase === "camera") fire();
    else if (phase === "photo") leave();
  };

  return (
    <button
      type="button"
      aria-label="Enter Frames"
      onClick={handleClick}
      className="fixed inset-0 z-[100] flex select-none items-center justify-center overflow-hidden bg-[#050403]"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 46%, rgba(28,22,16,0.4), #050403 66%)",
        }}
      />

      {/* the instant camera */}
      <motion.div
        className="relative"
        style={{
          opacity: phase === "camera" || phase === "flash" ? reveal : 0,
          scale: camScale,
          rotate: camRotate,
          x: camX,
        }}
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

      {/* camera caption */}
      <AnimatePresence>
        {armed && phase === "camera" && (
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

      {/* the welcome photograph */}
      {(phase === "photo" || phase === "out") && (
        <motion.div className="absolute inset-0" style={{ scale: photoScale }}>
          {heroImageUrl ? (
            <motion.div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url(${heroImageUrl})`,
                filter: photoFilter,
              }}
            />
          ) : (
            <motion.div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 34% 26%, #2a2620, #0a0908 70%)",
                filter: photoFilter,
              }}
            />
          )}
          {/* legibility wash — darkest in the centre where the words sit */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(5,4,3,0.72) 0%, rgba(5,4,3,0.4) 45%, rgba(5,4,3,0.7) 100%)",
            }}
          />
          {/* fading develop veil */}
          <motion.div
            className="absolute inset-0 bg-white"
            style={{ opacity: veilOpacity }}
          />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.7, ease: SOFT }}
            className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center [text-shadow:0_2px_30px_rgba(0,0,0,0.6)]"
          >
            <span className="font-mono text-[0.7rem] uppercase tracking-[0.45em] text-white/75">
              welcome to
            </span>
            <span className="mt-3 font-display text-[clamp(2.75rem,12vw,6rem)] font-semibold lowercase leading-[0.9] tracking-[-0.03em] text-white">
              frames
            </span>
            <span className="mt-4 font-mono text-[0.72rem] uppercase tracking-[0.4em] text-white/75">
              by saurabh
            </span>
            <motion.span
              className="mt-12 font-mono text-[0.62rem] uppercase tracking-[0.3em] text-white/55"
              animate={{ opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 2.4, repeat: Infinity }}
            >
              tap to continue
            </motion.span>
          </motion.div>
        </motion.div>
      )}

      {/* controls */}
      {armed && phase !== "out" && (
        <div className="absolute inset-x-0 bottom-9 flex items-center justify-center gap-7">
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              done();
            }}
            className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-paper/45 transition-colors hover:text-paper"
          >
            Skip intro
          </span>
          {soundEnabled && phase === "camera" && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                primeAudio();
                setMuted((m) => !m);
              }}
              className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-paper/45 transition-colors hover:text-paper"
            >
              {muted ? "Sound off" : "Sound on"}
            </span>
          )}
        </div>
      )}

      {/* directional flash bloom, anchored to the flash window */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{
          opacity: burstOpacity,
          scale: burstScale,
          background:
            "radial-gradient(circle at 56% 40%, #ffffff 0%, #ffffff 34%, rgba(255,255,255,0.35) 55%, transparent 72%)",
        }}
      />
    </button>
  );
}
