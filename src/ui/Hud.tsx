import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "../state/store";
import { profile, papers, projects, domainColor } from "../data/content";

function smoothstep(x: number, a: number, b: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export default function Hud() {
  const selected = useStore((s) => s.selected);
  const setSelected = useStore((s) => s.setSelected);
  const selectedProject = useStore((s) => s.selectedProject);
  const setSelectedProject = useStore((s) => s.setSelectedProject);
  const audioOn = useStore((s) => s.audioOn);
  const toggleAudio = useStore((s) => s.toggleAudio);

  const [progress, setLocalProgress] = useState(0);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setLocalProgress(useStore.getState().progress);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const organize = smoothstep(progress, 0.12, 0.62);
  const sceneLabel =
    progress < 0.3 ? "01 / origin" : progress < 0.62 ? "02 / knowledge network" : "03 / engineering lab";
  const selPaper = papers.find((p) => p.id === selected) ?? null;
  const selProject = projects.find((p) => p.id === selectedProject) ?? null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10,
        pointerEvents: "none",
        padding: "clamp(16px, 3vw, 34px)",
        fontFamily: "var(--font-display)",
        color: "var(--ink)",
      }}
    >
      {/* Identity — top left */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 1.4 }}
        style={{ position: "absolute", top: "clamp(16px,3vw,34px)", left: "clamp(16px,3vw,34px)" }}
      >
        <div style={{ fontSize: "clamp(15px,1.5vw,19px)", fontWeight: 600, letterSpacing: "0.01em" }}>
          {profile.name}
        </div>
        <div className="mono" style={{ fontSize: 11, color: "var(--ink-dim)", marginTop: 4 }}>
          {profile.role}
        </div>
      </motion.div>

      {/* Stats — top right */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1.4 }}
        className="mono"
        style={{
          position: "absolute",
          top: "clamp(16px,3vw,34px)",
          right: "clamp(16px,3vw,34px)",
          textAlign: "right",
          fontSize: 11,
          color: "var(--ink-dim)",
          lineHeight: 1.8,
        }}
      >
        {profile.stats.map((s) => (
          <div key={s.label}>
            <span style={{ color: "var(--ink)" }}>{s.value}</span> {s.label}
          </div>
        ))}
      </motion.div>

      {/* Telemetry — bottom left */}
      <div
        className="mono"
        style={{
          position: "absolute",
          bottom: "clamp(16px,3vw,34px)",
          left: "clamp(16px,3vw,34px)",
          fontSize: 11,
          color: "var(--ink-dim)",
          lineHeight: 1.8,
        }}
      >
        <div style={{ color: "var(--cyan)" }}>{sceneLabel}</div>
        <div>depth {(progress * 100).toFixed(0).padStart(3, "0")}%</div>
        <div>organize {organize.toFixed(2)}</div>
      </div>

      {/* Audio toggle — bottom right */}
      <button
        onClick={toggleAudio}
        aria-label={audioOn ? "mute ambient audio" : "enable ambient audio"}
        className="mono"
        style={{
          position: "absolute",
          bottom: "clamp(16px,3vw,34px)",
          right: "clamp(16px,3vw,34px)",
          pointerEvents: "auto",
          cursor: "pointer",
          background: "transparent",
          border: "1px solid rgba(72,230,255,0.3)",
          borderRadius: 6,
          color: audioOn ? "var(--cyan)" : "var(--ink-dim)",
          fontSize: 11,
          padding: "7px 11px",
          letterSpacing: "0.04em",
        }}
      >
        {audioOn ? "◉ sound on" : "◌ sound off"}
      </button>

      {/* Scroll-to-begin hint */}
      <AnimatePresence>
        {progress < 0.04 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 2.4, duration: 1.6 }}
            className="mono"
            style={{
              position: "absolute",
              bottom: "clamp(60px,12vh,120px)",
              left: 0,
              right: 0,
              textAlign: "center",
              fontSize: 11,
              color: "var(--ink-dim)",
              letterSpacing: "0.3em",
              textTransform: "uppercase",
            }}
          >
            scroll to descend
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selected publication panel */}
      <AnimatePresence>
        {selPaper && (
          <motion.div
            key={selPaper.id}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ type: "spring", stiffness: 220, damping: 28 }}
            style={{
              position: "absolute",
              top: "50%",
              right: "clamp(16px,3vw,34px)",
              transform: "translateY(-50%)",
              width: "min(380px, 80vw)",
              pointerEvents: "auto",
              background: "rgba(6,7,12,0.78)",
              border: `1px solid ${domainColor[selPaper.domain]}55`,
              borderRadius: 10,
              padding: "20px 20px 22px",
              backdropFilter: "blur(10px)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12 }}>
              <div
                className="mono"
                style={{ fontSize: 11, color: domainColor[selPaper.domain], letterSpacing: "0.05em" }}
              >
                {selPaper.short} · {selPaper.year}
              </div>
              <button
                onClick={() => setSelected(null)}
                aria-label="close"
                className="mono"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--ink-dim)",
                  cursor: "pointer",
                  fontSize: 14,
                  lineHeight: 1,
                }}
              >
                ✕
              </button>
            </div>

            <h2 style={{ fontSize: 16, fontWeight: 500, margin: "12px 0 8px", lineHeight: 1.35 }}>
              {selPaper.title}
            </h2>

            <div className="mono" style={{ fontSize: 11, color: "var(--ink-dim)", lineHeight: 1.7 }}>
              <div>{selPaper.authors}</div>
              <div style={{ color: "var(--ink)", marginTop: 6 }}>{selPaper.venue}</div>
              <div>{selPaper.ref}</div>
            </div>

            <p style={{ fontSize: 13, lineHeight: 1.6, color: "var(--ink)", margin: "14px 0 0", opacity: 0.92 }}>
              {selPaper.contribution}
            </p>

            <div
              className="mono"
              style={{
                marginTop: 14,
                paddingTop: 12,
                borderTop: "1px solid rgba(111,134,163,0.25)",
                fontSize: 12,
                color: domainColor[selPaper.domain],
              }}
            >
              {selPaper.metric}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selected project panel (Scene 3) */}
      <AnimatePresence>
        {selProject && (
          <motion.div
            key={selProject.id}
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ type: "spring", stiffness: 220, damping: 28 }}
            style={{
              position: "absolute",
              top: "50%",
              left: "clamp(16px,3vw,34px)",
              transform: "translateY(-50%)",
              width: "min(380px, 80vw)",
              pointerEvents: "auto",
              background: "rgba(6,7,12,0.78)",
              border: `1px solid ${(selProject.patent ? "#ffe6b0" : selProject.color)}55`,
              borderRadius: 10,
              padding: "20px 20px 22px",
              backdropFilter: "blur(10px)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12 }}>
              <div
                className="mono"
                style={{ fontSize: 11, color: selProject.color, letterSpacing: "0.05em" }}
              >
                {selProject.category}
              </div>
              <button
                onClick={() => setSelectedProject(null)}
                aria-label="close"
                className="mono"
                style={{ background: "transparent", border: "none", color: "var(--ink-dim)", cursor: "pointer", fontSize: 14, lineHeight: 1 }}
              >
                ✕
              </button>
            </div>

            <h2 style={{ fontSize: 16, fontWeight: 500, margin: "12px 0 8px", lineHeight: 1.35 }}>
              {selProject.name}
            </h2>

            {selProject.patent && (
              <div className="mono" style={{ fontSize: 10.5, color: "#ffe6b0", letterSpacing: "0.08em", marginBottom: 8 }}>
                ◆ patent · under evaluation 2026
              </div>
            )}

            <div className="mono" style={{ fontSize: 11, color: "var(--ink-dim)", lineHeight: 1.7 }}>
              {selProject.stack}
            </div>

            <p style={{ fontSize: 13, lineHeight: 1.6, color: "var(--ink)", margin: "14px 0 0", opacity: 0.92 }}>
              {selProject.blurb}
            </p>

            <div
              className="mono"
              style={{
                marginTop: 14,
                paddingTop: 12,
                borderTop: "1px solid rgba(111,134,163,0.25)",
                fontSize: 12,
                color: selProject.color,
              }}
            >
              {selProject.metric}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
