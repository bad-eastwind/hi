import * as THREE from "three";
import { papers, edges } from "../data/content";

// Deterministic 3D layout for the knowledge graph. Tuned so that:
// - lineage pairs (conference → journal) sit close together
// - the medical thoracic cluster reads as one body
// - vision (SR-GAN) and epidemiology (SIRD) branch off as distinct limbs
export const nodePositions: Record<string, [number, number, number]> = {
  sird: [-4.4, 2.6, -1.4], // epidemiology — far branch
  "cxultranet-c": [2.6, 1.9, 0.5], // origin of CX-Ultranet line
  "cxultranet-j": [3.7, -0.1, -0.5], // its journal extension (near parent)
  "capcam-conf": [-0.5, 1.1, 1.3], // origin of CAPCAM line
  capcam: [-1.4, -1.5, 0.7], // its journal extension (near parent)
  srgan: [4.5, 1.2, -1.6], // vision — generative branch
};

export function nodeVec(id: string): THREE.Vector3 {
  const p = nodePositions[id] ?? [0, 0, 0];
  return new THREE.Vector3(p[0], p[1], p[2]);
}

// Cheap deterministic PRNG so seeds are stable across reloads.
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

function gauss(rng: () => number, s: number) {
  // Box–Muller, scaled.
  const u = Math.max(1e-6, rng());
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * s;
}

export interface ParticleAttributes {
  seeds: Float32Array; // latent scatter position (unorganized)
  targets: Float32Array; // organized target (graph cluster / edges)
  randoms: Float32Array; // per-particle scalar for phase/size variation
  count: number;
}

// 70% of particles condense around the 6 publication nodes; 30% flow along the
// lineage edges so the graph's skeleton is hinted before the lines even appear.
export function buildParticleAttributes(count: number): ParticleAttributes {
  const rng = mulberry32(0xac71_5a01);
  const seeds = new Float32Array(count * 3);
  const targets = new Float32Array(count * 3);
  const randoms = new Float32Array(count);

  const ids = papers.map((p) => p.id);

  for (let i = 0; i < count; i++) {
    // Latent scatter: a large fuzzy sphere shell.
    const r = 9 + rng() * 9;
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    seeds[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
    seeds[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    seeds[i * 3 + 2] = r * Math.cos(phi);

    let tx: number, ty: number, tz: number;
    if (rng() < 0.45 || edges.length === 0) {
      // Tight, bright clump at a publication node.
      const id = ids[(rng() * ids.length) | 0];
      const n = nodePositions[id];
      tx = n[0] + gauss(rng, 0.5);
      ty = n[1] + gauss(rng, 0.5);
      tz = n[2] + gauss(rng, 0.5);
    } else {
      // Crisp filament riding a lineage/kin edge.
      const e = edges[(rng() * edges.length) | 0];
      const a = nodePositions[e.source];
      const b = nodePositions[e.target];
      const t = rng();
      tx = a[0] + (b[0] - a[0]) * t + gauss(rng, 0.07);
      ty = a[1] + (b[1] - a[1]) * t + gauss(rng, 0.07);
      tz = a[2] + (b[2] - a[2]) * t + gauss(rng, 0.07);
    }
    targets[i * 3 + 0] = tx;
    targets[i * 3 + 1] = ty;
    targets[i * 3 + 2] = tz;
    randoms[i] = rng();
  }

  return { seeds, targets, randoms, count };
}
