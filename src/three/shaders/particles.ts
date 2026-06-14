import { noiseChunk, rampChunk } from "./noise.glsl";

export const particleVertex = /* glsl */ `
uniform float uTime;
uniform float uOrganize;   // 0 = latent scatter, 1 = organized into the graph
uniform vec3  uPointer;    // attention / weak-supervision point (world space)
uniform float uPointerR;   // supervision radius
uniform float uSize;
uniform float uPixelRatio;
uniform float uReduced;    // 1 = reduced motion

attribute vec3  aTarget;
attribute float aRandom;

varying float vConf;
varying float vFade;

${noiseChunk}

void main(){
  vec3 seed = position;

  // Latent drift — divergence-free curl flow through the dark.
  float drift = mix(1.6, 0.4, uReduced);
  vec3 latent = seed + curlNoise(seed * 0.06 + uTime * 0.03) * drift;

  // Organized state — particles settle onto graph clusters/edges, slowly orbiting.
  vec3 organized = aTarget;
  float ang = uTime * 0.05 * (1.0 - uReduced);
  float cs = cos(ang), sn = sin(ang);
  organized.xz = mat2(cs, -sn, sn, cs) * organized.xz;

  vec3 pos = mix(latent, organized, uOrganize);

  // Weak supervision: attention raises local confidence and pulls particles in.
  float d = distance(pos, uPointer);
  float infl = exp(-(d * d) / (uPointerR * uPointerR));
  pos += (uPointer - pos) * infl * 0.35;

  float conf = clamp(uOrganize * 0.5 + infl * 0.7 + aRandom * 0.12, 0.0, 1.0);
  vConf = conf;

  // Once organized, dust beyond the graph fades to void (framed emptiness).
  vFade = 1.0 - smoothstep(4.5, 9.0, length(pos)) * uOrganize;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float size = uSize * (0.5 + conf * 1.3) * (0.55 + aRandom * 0.85);
  gl_PointSize = size * uPixelRatio * (12.0 / -mv.z);
}
`;

export const particleFragment = /* glsl */ `
precision highp float;
varying float vConf;
varying float vFade;

${rampChunk}

void main(){
  vec2 uv = gl_PointCoord - 0.5;
  float r = length(uv);
  float a = smoothstep(0.5, 0.0, r);
  a *= a;
  if (a < 0.01) discard;

  vec3 col = activationRamp(vConf);
  col += vec3(0.35) * smoothstep(0.16, 0.0, r) * vConf; // hot core
  gl_FragColor = vec4(col, a * (0.08 + vConf * 0.30) * vFade);
}
`;
