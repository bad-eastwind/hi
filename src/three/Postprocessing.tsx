import {
  EffectComposer,
  Bloom,
  DepthOfField,
  Vignette,
  Noise,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { useStore } from "../state/store";

// The instrument's optics: selective bloom for activation, depth-of-field for
// cinematic space, a quiet vignette and film grain. DOF is dropped on low tier.
export default function Postprocessing() {
  const tier = useStore((s) => s.tier);
  const reduced = useStore((s) => s.reducedMotion);
  const heavy = tier === "high" && !reduced;

  return (
    <EffectComposer multisampling={tier === "low" ? 0 : 2}>
      <Bloom
        intensity={0.5}
        luminanceThreshold={0.32}
        luminanceSmoothing={0.3}
        mipmapBlur
        radius={0.6}
      />
      {heavy ? (
        <DepthOfField focusDistance={0.012} focalLength={0.05} bokehScale={2.6} />
      ) : (
        <></>
      )}
      <Vignette eskil={false} offset={0.25} darkness={0.85} />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.045} />
    </EffectComposer>
  );
}
