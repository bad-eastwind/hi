import { create } from "zustand";

export type Tier = "high" | "mid" | "low";

interface AppState {
  progress: number; // 0..1 scroll-driven master timeline
  setProgress: (p: number) => void;

  hovered: string | null; // hovered paper id (Scene 2)
  setHovered: (id: string | null) => void;

  selected: string | null; // selected paper id (Scene 2)
  setSelected: (id: string | null) => void;

  hoveredProject: string | null; // hovered artifact id (Scene 3)
  setHoveredProject: (id: string | null) => void;

  selectedProject: string | null; // selected artifact id (Scene 3)
  setSelectedProject: (id: string | null) => void;

  tier: Tier;
  setTier: (t: Tier) => void;

  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;

  audioOn: boolean;
  toggleAudio: () => void;

  entered: boolean; // user has crossed the cold-open threshold
  setEntered: (v: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  progress: 0,
  setProgress: (p) => set({ progress: p }),

  hovered: null,
  setHovered: (id) => set({ hovered: id }),

  selected: null,
  setSelected: (id) => set({ selected: id }),

  hoveredProject: null,
  setHoveredProject: (id) => set({ hoveredProject: id }),

  selectedProject: null,
  setSelectedProject: (id) => set({ selectedProject: id }),

  tier: "high",
  setTier: (t) => set({ tier: t }),

  reducedMotion: false,
  setReducedMotion: (v) => set({ reducedMotion: v }),

  audioOn: false,
  toggleAudio: () => set((s) => ({ audioOn: !s.audioOn })),

  entered: false,
  setEntered: (v) => set({ entered: v }),
}));

// Particle budget per device tier (principle: scale spectacle to silicon).
export const PARTICLES: Record<Tier, number> = {
  high: 150000,
  mid: 80000,
  low: 24000,
};

// Dev-only handle for debugging from the console / preview tooling.
if (import.meta.env.DEV && typeof window !== "undefined") {
  (window as unknown as { useStore: typeof useStore }).useStore = useStore;
}
