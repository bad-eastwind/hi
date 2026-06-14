import type { ArtifactMode } from "../data/content";

// Procedural point clouds for Scene 3 artifacts. Each shape is built so its
// geometry + motion archetype reads as the system's function. All clouds live in
// a local space of radius ~1.5 and feed the shared artifact shader.

export interface ArtifactGeo {
  position: Float32Array; // start position (or static for structure)
  alt: Float32Array; // morph target (mix dest for collapse/peel/pulse)
  phase: Float32Array; // per-point phase; <0 marks static "structure" points
  count: number;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gauss(r: () => number, s: number) {
  const u = Math.max(1e-6, r());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()) * s;
}

function pack(pts: number[][], alts: number[][], phases: number[]): ArtifactGeo {
  const count = pts.length;
  const position = new Float32Array(count * 3);
  const alt = new Float32Array(count * 3);
  const phase = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    position[i * 3] = pts[i][0];
    position[i * 3 + 1] = pts[i][1];
    position[i * 3 + 2] = pts[i][2];
    alt[i * 3] = alts[i][0];
    alt[i * 3 + 1] = alts[i][1];
    alt[i * 3 + 2] = alts[i][2];
    phase[i] = phases[i];
  }
  return { position, alt, phase, count };
}

// RAG — tokens flow left→right through a series of retrieval/rerank gates.
function flow(r: () => number): ArtifactGeo {
  const pts: number[][] = [], alts: number[][] = [], ph: number[] = [];
  const gateX = [-1.4, -0.7, 0, 0.7, 1.4];
  for (const x of gateX) {
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const p = [x, Math.cos(a) * 0.6, Math.sin(a) * 0.6];
      pts.push(p); alts.push(p); ph.push(-1); // gate = static structure
    }
  }
  for (let i = 0; i < 280; i++) {
    const p = [0, gauss(r, 0.22), gauss(r, 0.22)];
    pts.push(p); alts.push(p); ph.push(r()); // token = flows along x
  }
  return pack(pts, alts, ph);
}

// Agentic — a reasoning tree collapses into a schema-valid JSON lattice.
function collapse(r: () => number): ArtifactGeo {
  const pts: number[][] = [], alts: number[][] = [], ph: number[] = [];
  // tree nodes (top → branching down)
  const nodes = [[0, 1.4, 0]];
  let layer = [[0, 1.4, 0]];
  for (let d = 0; d < 3; d++) {
    const next: number[][] = [];
    for (const n of layer) {
      for (const s of [-1, 1]) {
        const c = [n[0] + s * (0.8 - d * 0.18), n[1] - 0.7, n[2] + gauss(r, 0.2)];
        next.push(c); nodes.push(c);
      }
    }
    layer = next;
  }
  // 3x3x3 JSON lattice
  const lattice: number[][] = [];
  for (let x = -1; x <= 1; x++)
    for (let y = -1; y <= 1; y++)
      for (let z = -1; z <= 1; z++) lattice.push([x * 0.55, -1.0 + y * 0.45, z * 0.55]);
  for (let i = 0; i < 230; i++) {
    const n = nodes[(r() * nodes.length) | 0];
    const start = [n[0] + gauss(r, 0.08), n[1] + gauss(r, 0.08), n[2] + gauss(r, 0.08)];
    const l = lattice[i % lattice.length];
    pts.push(start); alts.push([l[0] + gauss(r, 0.04), l[1] + gauss(r, 0.04), l[2] + gauss(r, 0.04)]); ph.push(r());
  }
  return pack(pts, alts, ph);
}

// Segmentation — region masks peel outward off a face volume.
function peel(r: () => number): ArtifactGeo {
  const pts: number[][] = [], alts: number[][] = [], ph: number[] = [];
  for (let i = 0; i < 560; i++) {
    const th = r() * Math.PI * 2, z = 2 * r() - 1, s = Math.sqrt(1 - z * z);
    const dir = [s * Math.cos(th), s * Math.sin(th), z];
    pts.push([dir[0] * 0.7, dir[1] * 0.7, dir[2] * 0.7]);
    const k = 1.35 + r() * 0.25;
    alts.push([dir[0] * k, dir[1] * k, dir[2] * k]);
    ph.push(r());
  }
  return pack(pts, alts, ph);
}

// Edge NER — a dense block compresses (quantization) then fires fast.
function pulse(r: () => number): ArtifactGeo {
  const pts: number[][] = [], alts: number[][] = [], ph: number[] = [];
  for (let i = 0; i < 620; i++) {
    const p = [2 * r() - 1, 2 * r() - 1, 2 * r() - 1];
    pts.push(p);
    alts.push([p[0] * 0.42, p[1] * 0.42, p[2] * 0.42]); // quantized / compressed
    ph.push(r());
  }
  return pack(pts, alts, ph);
}

// Biometric — two token clusters cross-link and match against an identity ledger.
function link(r: () => number): ArtifactGeo {
  const pts: number[][] = [], alts: number[][] = [], ph: number[] = [];
  const A = [-0.95, 0, 0], B = [0.95, 0, 0];
  for (let i = 0; i < 150; i++) {
    const p = [A[0] + gauss(r, 0.28), A[1] + gauss(r, 0.45), A[2] + gauss(r, 0.28)];
    pts.push(p); alts.push(p); ph.push(r());
  }
  for (let i = 0; i < 150; i++) {
    const p = [B[0] + gauss(r, 0.28), B[1] + gauss(r, 0.45), B[2] + gauss(r, 0.28)];
    pts.push(p); alts.push(p); ph.push(r());
  }
  for (let i = 0; i < 160; i++) {
    const t = r();
    const ay = gauss(r, 0.4), by = gauss(r, 0.4);
    const p = [A[0] + (B[0] - A[0]) * t, ay + (by - ay) * t, gauss(r, 0.06)];
    pts.push(p); alts.push(p); ph.push(t); // matching line; phase=t for travelling pulse
  }
  return pack(pts, alts, ph);
}

// SARIMA — a time-series ribbon undulates beneath two alert thresholds.
function wave(_r: () => number): ArtifactGeo {
  const pts: number[][] = [], alts: number[][] = [], ph: number[] = [];
  const lanes = [-0.35, 0, 0.35];
  for (const z of lanes) {
    for (let i = 0; i < 120; i++) {
      const x = -1.5 + (i / 119) * 3.0;
      const p = [x, 0, z];
      pts.push(p); alts.push(p); ph.push((x + 1.5) / 3.0); // wave param along x
    }
  }
  for (const y of [0.85, -0.85]) {
    for (let i = 0; i < 24; i++) {
      const p = [-1.5 + (i / 23) * 3.0, y, 0];
      pts.push(p); alts.push(p); ph.push(-1); // static threshold markers
    }
  }
  return pack(pts, alts, ph);
}

const builders: Record<ArtifactMode, (r: () => number) => ArtifactGeo> = {
  flow,
  collapse,
  peel,
  pulse,
  link,
  wave,
};

export const modeIndex: Record<ArtifactMode, number> = {
  flow: 0,
  collapse: 1,
  peel: 1,
  pulse: 1,
  link: 3,
  wave: 2,
};

export function buildArtifact(mode: ArtifactMode, seed: number): ArtifactGeo {
  return builders[mode](mulberry32(seed));
}
