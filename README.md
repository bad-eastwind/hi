# ACTIVATION

An interactive computational universe for **Anwesh Kabiraj** — AI engineer & applied researcher.

> Thesis: _the cursor is a supervision signal; the world is a live class-activation map._
> Attention localizes meaning out of noise — mirroring CAPCAM (weakly-supervised,
> explainable disease localization). The site behaves like one of his models.

This repo is the **vertical slice**: the scaffold plus the first two of six scenes.

## Scenes

| # | Scene | Status | Résumé binding |
|---|-------|--------|----------------|
| 1 | Origin | ✅ built | GPU curl-noise field self-organizing (weak supervision) |
| 2 | Knowledge network | ✅ built | 6 real publications, lineage edges (ISVC→Health&Tech, IRI→ASC), SIRD-style influence pulses |
| 3 | Engineering lab | ✅ built | 6 procedural artifacts (form encodes function): RAG, agentic, segmentation, edge-NER, biometric, SARIMA. Patent seals on the two patent-track systems |
| 4 | Capability field | ▫ planned | Skill lattice reorganizes around a selection |
| 5 | Impact | ▫ planned | Convergence: 800+ offices, 18× latency, honours |
| 6 | Future | ▫ planned | Expanding universe; 2026 patents glow unresolved |

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc + vite production build
```

## Stack

React 18 · TypeScript · three.js · react-three-fiber · drei · @react-three/postprocessing ·
GSAP-style scroll (drei `ScrollControls`) · Framer Motion (HUD) · Zustand.

## Structure

```
src/
  data/content.ts        single source of truth — distilled from the résumé
  state/store.ts         zustand store + per-tier particle budgets
  three/
    Experience.tsx       Canvas, ScrollControls, scroll driver, perf guard
    CameraRig.tsx        CatmullRom camera descent driven by scroll
    layout.ts            deterministic graph layout + particle target generation
    Postprocessing.tsx   bloom · DOF (high tier) · vignette · film grain
    useDeviceTier.ts     tier detection + prefers-reduced-motion
    shaders/             simplex/curl noise, activation colormap, particle shaders
    scenes/
      OriginField.tsx    Scene 1 — GPU particle field (weak supervision)
      KnowledgeNetwork.tsx  Scene 2 — nodes, edges, SIRD pulses, hover/select
  ui/Hud.tsx             DOM overlay — identity, telemetry, panel, audio toggle
  audio/useAudio.ts      generative ambient drone (muted by default)
```

## Design system

- **Void** `#06070C` · activation ramp (cold→hot = low→high confidence):
  indigo `#1A1B3A` → teal `#1E8C7E` → cyan `#48E6FF` → amber `#FFE6B0`.
- Display: Space Grotesk · Data/telemetry: JetBrains Mono.
- Motion: critically-damped springs (`MathUtils.damp`), no bouncy easing.

## Performance

- Tiered particle counts (150k / 80k / 24k) by device; DPR clamp; drei
  `PerformanceMonitor` auto-regresses tier on sustained frame drops.
- Stateless GPU particles (position from attributes + curl noise in the vertex
  shader) — no per-frame CPU work over the point cloud.
- Reduced-motion: freezes drift/orbit, disables DOF and pointer parallax.

## Principle

Semantic determinism: every particle count, node, edge, colour, and motion traces
to a fact in `content.ts`. Nothing decorative survives.
