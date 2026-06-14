import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildParticleAttributes } from "../layout";
import { particleVertex, particleFragment } from "../shaders/particles";
import { useStore, PARTICLES } from "../../state/store";

// Scene 1 — Origin. A latent particle field that self-organizes (weak supervision)
// into the skeleton of the knowledge graph as the visitor descends.
export default function OriginField() {
  const points = useRef<THREE.Points>(null!);
  const { gl } = useThree();

  const tier = useStore((s) => s.tier);
  const reduced = useStore((s) => s.reducedMotion);
  const count = PARTICLES[tier];

  const { geometry, uniforms } = useMemo(() => {
    const { seeds, targets, randoms } = buildParticleAttributes(count);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(seeds, 3));
    g.setAttribute("aTarget", new THREE.BufferAttribute(targets, 3));
    g.setAttribute("aRandom", new THREE.BufferAttribute(randoms, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 24);

    const u = {
      uTime: { value: 0 },
      uOrganize: { value: 0 },
      uPointer: { value: new THREE.Vector3(0, 0, 0) },
      uPointerR: { value: 3.2 },
      uSize: { value: 1.7 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uReduced: { value: reduced ? 1 : 0 },
    };
    return { geometry: g, uniforms: u };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  // Project the pointer onto the z=0 plane so attention lives in world space.
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    uniforms.uTime.value += dt;
    uniforms.uReduced.value = reduced ? 1 : 0;

    const progress = useStore.getState().progress;
    const organize = THREE.MathUtils.smoothstep(progress, 0.12, 0.62);
    uniforms.uOrganize.value = THREE.MathUtils.damp(
      uniforms.uOrganize.value,
      organize,
      4,
      dt
    );

    if (!reduced) {
      ray.setFromCamera(state.pointer, state.camera);
      if (ray.ray.intersectPlane(plane, hit)) target.copy(hit);
    } else {
      target.set(0, 0, 0);
    }
    (uniforms.uPointer.value as THREE.Vector3).lerp(target, 1 - Math.pow(0.0001, dt));

    if (points.current) points.current.rotation.y += dt * 0.01 * (reduced ? 0 : 1);
  });

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        vertexShader={particleVertex}
        fragmentShader={particleFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        depthTest
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
