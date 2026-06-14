import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { projects, type Project } from "../../data/content";
import { buildArtifact, modeIndex } from "../artifactGeometry";
import { artifactVertex, artifactFragment } from "../shaders/artifact";
import { useStore } from "../../state/store";

export function labAppear(progress: number) {
  return THREE.MathUtils.smoothstep(progress, 0.66, 0.82);
}

function hashSeed(id: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

function Artifact({ project }: { project: Project }) {
  const group = useRef<THREE.Group>(null!);
  const points = useRef<THREE.Points>(null!);
  const { gl } = useThree();

  const reduced = useStore((s) => s.reducedMotion);
  const setHoveredProject = useStore((s) => s.setHoveredProject);
  const setSelectedProject = useStore((s) => s.setSelectedProject);

  const { geometry, uniforms } = useMemo(() => {
    const geo = buildArtifact(project.mode, hashSeed(project.id));
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(geo.position, 3));
    g.setAttribute("aAlt", new THREE.BufferAttribute(geo.alt, 3));
    g.setAttribute("aPhase", new THREE.BufferAttribute(geo.phase, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3);
    const u = {
      uTime: { value: Math.random() * 10 },
      uHover: { value: 0 },
      uSize: { value: 4.0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uReduced: { value: reduced ? 1 : 0 },
      uAppear: { value: 0 },
      uSpeed: { value: project.speed },
      uMode: { value: modeIndex[project.mode] },
      uColor: { value: new THREE.Color(project.color) },
    };
    return { geometry: g, uniforms: u };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project.id]);

  // Drag to rotate this artifact (window-level so the drag survives leaving it).
  const dragging = useRef(false);
  const rot = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!dragging.current) return;
      rot.current.y += e.movementX * 0.01;
      rot.current.x = THREE.MathUtils.clamp(rot.current.x + e.movementY * 0.006, -0.6, 0.6);
    };
    const up = () => {
      if (dragging.current) {
        dragging.current = false;
        document.body.style.cursor = "auto";
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30);
    if (!reduced) uniforms.uTime.value += dt;
    const appear = labAppear(useStore.getState().progress);
    uniforms.uAppear.value = appear;

    const st = useStore.getState();
    const active = st.hoveredProject === project.id || st.selectedProject === project.id;
    uniforms.uHover.value = THREE.MathUtils.damp(uniforms.uHover.value, active ? 1 : 0, 8, dt);

    if (!dragging.current && !reduced) rot.current.y += dt * 0.18;
    group.current.rotation.set(rot.current.x, rot.current.y, 0);
    group.current.visible = appear > 0.01;
  });

  const accent = project.patent ? "#ffe6b0" : project.color;

  return (
    <group position={project.pos}>
      <group ref={group}>
        <points
          ref={points}
          geometry={geometry}
          frustumCulled={false}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredProject(project.id);
            document.body.style.cursor = "grab";
          }}
          onPointerOut={() => {
            setHoveredProject(null);
            if (!dragging.current) document.body.style.cursor = "auto";
          }}
          onPointerDown={(e) => {
            e.stopPropagation();
            dragging.current = true;
            document.body.style.cursor = "grabbing";
          }}
          onClick={(e) => {
            e.stopPropagation();
            const cur = useStore.getState().selectedProject;
            setSelectedProject(cur === project.id ? null : project.id);
          }}
        >
          <shaderMaterial
            vertexShader={artifactVertex}
            fragmentShader={artifactFragment}
            uniforms={uniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      <Html center position={[0, -1.9, 0]} distanceFactor={11} style={{ pointerEvents: "none" }} zIndexRange={[15, 0]}>
        <div style={{ textAlign: "center", whiteSpace: "nowrap", fontFamily: "var(--font-mono)" }}>
          <div style={{ fontSize: 11, color: "#cfe9ff", letterSpacing: "0.02em" }}>{project.name}</div>
          <div style={{ fontSize: 9.5, color: "#6f86a3", marginTop: 2 }}>{project.category}</div>
          {project.patent && (
            <div style={{ fontSize: 9, color: accent, marginTop: 3, letterSpacing: "0.08em" }}>
              ◆ patent · under evaluation 2026
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}

export default function EngineeringLab() {
  return (
    <group>
      {projects.map((p) => (
        <Artifact key={p.id} project={p} />
      ))}
    </group>
  );
}
