import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ScrollControls, useScroll, PerformanceMonitor, AdaptiveDpr } from "@react-three/drei";
import * as THREE from "three";
import OriginField from "./scenes/OriginField";
import KnowledgeNetwork from "./scenes/KnowledgeNetwork";
import EngineeringLab from "./scenes/EngineeringLab";
import CameraRig from "./CameraRig";
import Postprocessing from "./Postprocessing";
import { useStore, type Tier } from "../state/store";

function ScrollDriver() {
  const scroll = useScroll();
  const last = useRef(-1);
  useFrame(() => {
    const o = scroll.offset;
    if (Math.abs(o - last.current) > 0.0008) {
      last.current = o;
      useStore.getState().setProgress(o);
    }
  });
  return null;
}

function PerfGuard() {
  const setTier = useStore((s) => s.setTier);
  return (
    <PerformanceMonitor
      onDecline={() => {
        const order: Tier[] = ["high", "mid", "low"];
        const cur = useStore.getState().tier;
        const next = order[Math.min(order.indexOf(cur) + 1, order.length - 1)];
        if (next !== cur) setTier(next);
      }}
    />
  );
}

export default function Experience() {
  const tier = useStore((s) => s.tier);
  const dprMax = tier === "high" ? 2 : tier === "mid" ? 1.5 : 1;

  return (
    <Canvas
      dpr={[1, dprMax]}
      gl={{ antialias: false, powerPreference: "high-performance", alpha: false }}
      camera={{ position: [0, 0, 18], fov: 50, near: 0.1, far: 120 }}
      onCreated={({ gl }) => gl.setClearColor(new THREE.Color("#06070c"), 1)}
    >
      <PerfGuard />
      <AdaptiveDpr pixelated />
      <Suspense fallback={null}>
        <ScrollControls pages={4} damping={0.28}>
          <ScrollDriver />
          <CameraRig />
          <OriginField />
          <KnowledgeNetwork />
          <EngineeringLab />
        </ScrollControls>
        <Postprocessing />
      </Suspense>
    </Canvas>
  );
}
