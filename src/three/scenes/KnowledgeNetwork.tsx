import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Line, Html } from "@react-three/drei";
import * as THREE from "three";
import { papers, edges, domainColor } from "../../data/content";
import { nodePositions, nodeVec } from "../layout";
import { useStore } from "../../state/store";

function appearFactor(progress: number) {
  // Rise into act 2, then fade out as the camera descends into the lab (act 3).
  const rise = THREE.MathUtils.smoothstep(progress, 0.28, 0.48);
  const fall = 1 - THREE.MathUtils.smoothstep(progress, 0.62, 0.8);
  return rise * fall;
}

function Node({ id }: { id: string }) {
  const paper = papers.find((p) => p.id === id)!;
  const mesh = useRef<THREE.Mesh>(null!);
  const halo = useRef<THREE.Mesh>(null!);
  const [local, setLocal] = useState(false);

  const hovered = useStore((s) => s.hovered);
  const selected = useStore((s) => s.selected);
  const setHovered = useStore((s) => s.setHovered);
  const setSelected = useStore((s) => s.setSelected);

  const color = useMemo(() => new THREE.Color(domainColor[paper.domain]), [paper.domain]);
  const active = hovered === id || selected === id;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const appear = appearFactor(useStore.getState().progress);
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.6 + paper.year) * 0.06;
    const want = appear * (active ? 1.9 : 1) * pulse;
    const s = THREE.MathUtils.damp(mesh.current.scale.x, want, 8, dt);
    mesh.current.scale.setScalar(s);
    halo.current.scale.setScalar(s * 2.2);
    (halo.current.material as THREE.MeshBasicMaterial).opacity =
      appear * (active ? 0.24 : 0.08);
    (mesh.current.material as THREE.MeshBasicMaterial).opacity = appear;
  });

  const pos = nodePositions[id];

  return (
    <group position={pos}>
      <mesh ref={halo}>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.12}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh
        ref={mesh}
        onPointerOver={(e) => {
          e.stopPropagation();
          setLocal(true);
          setHovered(id);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setLocal(false);
          setHovered(null);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          e.stopPropagation();
          setSelected(selected === id ? null : id);
        }}
      >
        <icosahedronGeometry args={[0.18, 1]} />
        <meshBasicMaterial color={color} transparent toneMapped={false} />
      </mesh>

      {(local || hovered === id) && (
        <Html center distanceFactor={9} style={{ pointerEvents: "none" }} zIndexRange={[20, 0]}>
          <div
            style={{
              transform: "translateY(-150%)",
              whiteSpace: "nowrap",
              fontFamily: "var(--font-mono)",
              fontSize: 11,
              lineHeight: 1.5,
              color: "#cfe9ff",
              background: "rgba(6,7,12,0.72)",
              border: "1px solid rgba(72,230,255,0.35)",
              borderRadius: 6,
              padding: "6px 9px",
              backdropFilter: "blur(6px)",
            }}
          >
            <div style={{ color: domainColor[paper.domain], fontWeight: 500 }}>{paper.short}</div>
            <div style={{ color: "#6f86a3" }}>
              {paper.venue} · {paper.year}
            </div>
            <div>{paper.metric}</div>
          </div>
        </Html>
      )}
    </group>
  );
}

function Pulse({ a, b, offset }: { a: THREE.Vector3; b: THREE.Vector3; offset: number }) {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame((state) => {
    const appear = appearFactor(useStore.getState().progress);
    // SIRD-style influence travelling source → target along the lineage edge.
    const t = (state.clock.elapsedTime * 0.22 + offset) % 1;
    ref.current.position.lerpVectors(a, b, t);
    const fade = Math.sin(t * Math.PI); // bright in the middle of the journey
    ref.current.scale.setScalar(appear * (0.06 + fade * 0.06));
    (ref.current.material as THREE.MeshBasicMaterial).opacity = appear * fade * 0.9;
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[1, 12, 12]} />
      <meshBasicMaterial
        color="#ffe6b0"
        transparent
        toneMapped={false}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

export default function KnowledgeNetwork() {
  const lineEdges = useMemo(
    () =>
      edges.map((e) => ({
        ...e,
        points: [
          nodePositions[e.source] as [number, number, number],
          nodePositions[e.target] as [number, number, number],
        ],
        a: nodeVec(e.source),
        b: nodeVec(e.target),
      })),
    []
  );

  const group = useRef<THREE.Group>(null!);
  useFrame(() => {
    const appear = appearFactor(useStore.getState().progress);
    group.current.visible = appear > 0.01;
  });

  return (
    <group ref={group}>
      {lineEdges.map((e, i) => (
        <Line
          key={i}
          points={e.points}
          color={e.kind === "lineage" ? "#48e6ff" : "#1e8c7e"}
          lineWidth={e.kind === "lineage" ? 1.2 : 0.6}
          transparent
          opacity={e.kind === "lineage" ? 0.5 : 0.18}
          depthWrite={false}
        />
      ))}

      {lineEdges
        .filter((e) => e.kind === "lineage")
        .map((e, i) => (
          <Pulse key={`p${i}`} a={e.a} b={e.b} offset={i * 0.5} />
        ))}

      {papers.map((p) => (
        <Node key={p.id} id={p.id} />
      ))}
    </group>
  );
}
