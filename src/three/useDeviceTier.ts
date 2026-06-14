import { useEffect } from "react";
import { useStore, type Tier } from "../state/store";

function detectTier(): Tier {
  if (typeof window === "undefined") return "mid";
  const ua = navigator.userAgent;
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;

  if (mobile || mem <= 4 || cores <= 4) return "low";
  if (mem <= 8 || cores <= 8) return "mid";
  return "high";
}

// Sets the initial particle/effect tier and wires prefers-reduced-motion.
export function useDeviceTier() {
  const setTier = useStore((s) => s.setTier);
  const setReducedMotion = useStore((s) => s.setReducedMotion);

  useEffect(() => {
    setTier(detectTier());

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [setTier, setReducedMotion]);
}
