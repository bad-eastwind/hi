import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useStore } from "../state/store";

// Scroll is time and depth: a single CatmullRom spline carries the camera from
// the latent dark of Origin down into the knowledge graph.
export default function CameraRig() {
  const { camera } = useThree();
  const reduced = useStore((s) => s.reducedMotion);

  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 19), // origin field
        new THREE.Vector3(1.6, 0.8, 16.5),
        new THREE.Vector3(3.4, 1.6, 15),
        new THREE.Vector3(4.6, 2.0, 13.5), // knowledge graph
        new THREE.Vector3(2.4, -4.5, 15.5), // descent
        new THREE.Vector3(0.4, -11, 17), // approach lab
        new THREE.Vector3(0.4, -14, 16.5), // engineering lab
      ]),
    []
  );

  const graphCentroid = useMemo(() => new THREE.Vector3(0.5, 0.5, 0), []);
  const labCenter = useMemo(() => new THREE.Vector3(0, -14, 0), []);
  const origin = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const wantPos = useMemo(() => new THREE.Vector3(), []);
  const look = useRef(new THREE.Vector3(0, 0, 0));
  const wantLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const p = useStore.getState().progress;

    curve.getPoint(THREE.MathUtils.clamp(p, 0, 1), wantPos);

    if (!reduced) {
      wantPos.x += state.pointer.x * 0.7;
      wantPos.y += state.pointer.y * 0.5;
    }

    const k = 1 - Math.pow(0.0001, dt);
    camera.position.lerp(wantPos, k);

    const toGraph = THREE.MathUtils.smoothstep(p, 0.18, 0.45);
    const toLab = THREE.MathUtils.smoothstep(p, 0.6, 0.86);
    wantLook.lerpVectors(origin, graphCentroid, toGraph);
    wantLook.lerp(labCenter, toLab);
    look.current.lerp(wantLook, k);
    camera.lookAt(look.current);
  });

  return null;
}
