// Shared shader for Scene 3 artifacts. uMode selects the motion archetype:
// 0 flow · 1 morph (collapse/peel/pulse) · 2 wave · 3 link.
export const artifactVertex = /* glsl */ `
uniform float uTime;
uniform float uHover;
uniform float uSize;
uniform float uPixelRatio;
uniform float uReduced;
uniform float uAppear;
uniform float uSpeed;
uniform int   uMode;

attribute vec3  aAlt;
attribute float aPhase;

varying float vGlow;

void main(){
  vec3 pos = position;
  float t = uTime;
  float glow = 0.4 + uHover * 0.55;
  float TAU = 6.28318;

  if (uMode == 0) {
    // flow — tokens stream along x through the static gates
    if (aPhase >= 0.0) {
      float f = fract(aPhase + t * uSpeed);
      pos = vec3(mix(-1.4, 1.4, f), position.y, position.z);
      glow += (1.0 - abs(f - 0.5) * 2.0) * 0.5;
    } else {
      glow += 0.12;
    }
  } else if (uMode == 1) {
    // morph — start <-> alt (reasoning→json, peel, quantize/fire)
    float m = 0.5 + 0.5 * sin(t * uSpeed * TAU * 0.5 + aPhase * TAU);
    pos = mix(position, aAlt, m);
    glow += m * 0.3;
  } else if (uMode == 2) {
    // wave — time series undulation; static threshold markers stay bright
    if (aPhase >= 0.0) {
      float y = position.y + sin(position.x * 2.2 + t * 1.3 + aPhase * TAU) * 0.42;
      pos = vec3(position.x, y, position.z);
    } else {
      glow += 0.5;
    }
  } else if (uMode == 3) {
    // link — cross-matching pulses travelling between clusters
    glow += (0.5 + 0.5 * sin(t * 2.0 - aPhase * TAU * 1.5)) * 0.45;
  }

  vGlow = glow * uAppear;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * (0.55 + glow) * uPixelRatio * (10.0 / -mv.z);
}
`;

export const artifactFragment = /* glsl */ `
precision highp float;
uniform vec3 uColor;
varying float vGlow;

void main(){
  vec2 uv = gl_PointCoord - 0.5;
  float r = length(uv);
  float a = smoothstep(0.5, 0.0, r);
  a *= a;
  if (a < 0.01) discard;
  vec3 col = uColor * (0.5 + vGlow);
  col += vec3(0.4) * smoothstep(0.16, 0.0, r) * vGlow;
  gl_FragColor = vec4(col, a * clamp(vGlow, 0.0, 1.0));
}
`;
