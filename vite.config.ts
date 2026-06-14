import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GLSL is inlined as template strings (see src/three/shaders), so no glsl plugin needed.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, host: true },
  build: {
    target: "es2020",
    rollupOptions: {
      output: {
        manualChunks: {
          three: ["three"],
          r3f: ["@react-three/fiber", "@react-three/drei"],
          post: ["postprocessing", "@react-three/postprocessing"],
        },
      },
    },
  },
});
