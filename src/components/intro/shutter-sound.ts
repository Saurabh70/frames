"use client";

/**
 * A synthesized mechanical shutter click — no audio asset needed.
 * Two sharp transients (mirror up / curtain close) over a noise burst.
 * Silent if the AudioContext can't start (e.g. no user gesture yet).
 */
let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    ctx ??= new (window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext)();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tick(at: number, gainValue: number, freq: number) {
  const c = ctx!;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(freq, at);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.4, at + 0.03);
  gain.gain.setValueAtTime(gainValue, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
  osc.connect(gain).connect(c.destination);
  osc.start(at);
  osc.stop(at + 0.06);
}

function noiseBurst(at: number, duration: number, gainValue: number) {
  const c = ctx!;
  const frames = Math.floor(c.sampleRate * duration);
  const buffer = c.createBuffer(1, frames, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  }
  const src = c.createBufferSource();
  const gain = c.createGain();
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 2600;
  gain.gain.setValueAtTime(gainValue, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  src.buffer = buffer;
  src.connect(filter).connect(gain).connect(c.destination);
  src.start(at);
}

export function playShutter() {
  const c = getCtx();
  if (!c || c.state !== "running") return;
  const t = c.currentTime;
  tick(t, 0.22, 1400);
  noiseBurst(t + 0.004, 0.05, 0.12);
  tick(t + 0.11, 0.16, 900);
  noiseBurst(t + 0.11, 0.04, 0.08);
}

/** A short AF-confirm chirp, like a phone locking focus. */
export function playFocusBeep() {
  const c = getCtx();
  if (!c || c.state !== "running") return;
  const t = c.currentTime;
  const beep = (at: number, freq: number) => {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.14, at + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.09);
    osc.connect(gain).connect(c.destination);
    osc.start(at);
    osc.stop(at + 0.1);
  };
  beep(t, 2100);
  beep(t + 0.1, 2100);
}

/** Call from inside a click handler to unlock audio for later. */
export function primeAudio() {
  getCtx();
}
