import { useEffect, useRef } from "react";
import { useStore } from "../state/store";

// Generative ambient bed — a slow detuned drone with LFO breathing. No audio
// files; synthesized in Web Audio. Muted by default; starts on the user's toggle.
export function useAudio() {
  const audioOn = useStore((s) => s.audioOn);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (audioOn) {
      if (!ctxRef.current) {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new Ctx();
        const master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);

        const freqs = [55, 82.41, 110, 164.81]; // A1, E2, A2, E3 — open, calm
        freqs.forEach((f, i) => {
          const osc = ctx.createOscillator();
          osc.type = "sine";
          osc.frequency.value = f;
          osc.detune.value = (i % 2 === 0 ? -1 : 1) * 4;

          const g = ctx.createGain();
          g.gain.value = 0.12 / (i + 1);

          const lfo = ctx.createOscillator();
          lfo.frequency.value = 0.04 + i * 0.025;
          const lfoG = ctx.createGain();
          lfoG.gain.value = 0.05;
          lfo.connect(lfoG);
          lfoG.connect(g.gain);

          osc.connect(g);
          g.connect(master);
          osc.start();
          lfo.start();
        });

        ctxRef.current = ctx;
        masterRef.current = master;
      }

      const ctx = ctxRef.current;
      if (ctx.state === "suspended") void ctx.resume();
      const m = masterRef.current!;
      m.gain.cancelScheduledValues(ctx.currentTime);
      m.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 1.4);
    } else if (ctxRef.current && masterRef.current) {
      const ctx = ctxRef.current;
      const m = masterRef.current;
      m.gain.cancelScheduledValues(ctx.currentTime);
      m.gain.linearRampToValueAtTime(0.0, ctx.currentTime + 0.6);
    }
  }, [audioOn]);

  useEffect(() => () => void ctxRef.current?.close(), []);
}
