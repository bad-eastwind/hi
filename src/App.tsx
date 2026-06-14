import Experience from "./three/Experience";
import Hud from "./ui/Hud";
import { useDeviceTier } from "./three/useDeviceTier";
import { useAudio } from "./audio/useAudio";

export default function App() {
  useDeviceTier();
  useAudio();

  return (
    <>
      <Experience />
      <Hud />
    </>
  );
}
