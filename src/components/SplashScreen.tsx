import { useEffect, useState } from "react";
import logoIcon from "../assets/qarrib-logo-icon.png";

const DISPLAY_MS = 2000;
const FADE_OUT_MS = 400;

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const leaveTimer = window.setTimeout(() => setLeaving(true), DISPLAY_MS);
    const finishTimer = window.setTimeout(onFinish, DISPLAY_MS + FADE_OUT_MS);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(finishTimer);
    };
  }, [onFinish]);

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-primary-green px-8 transition-opacity duration-[400ms] ease-out"
      style={{ opacity: leaving ? 0 : 1 }}
    >
      <div
        className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-white shadow-float"
        style={{ animation: "splash-in 700ms cubic-bezier(0.22, 1, 0.36, 1) both" }}
      >
        <img src={logoIcon} alt="قَرِّب" className="h-16 w-16 object-contain" />
      </div>

      <div
        className="flex flex-col items-center gap-2 text-center"
        style={{ animation: "splash-in 700ms cubic-bezier(0.22, 1, 0.36, 1) 120ms both" }}
      >
        <span className="font-ar text-3xl font-extrabold leading-none text-white">قَرِّب</span>
        <p className="text-body-sm font-semibold text-white/90">كل اللي تحبّه، أقرب لك</p>
      </div>
    </div>
  );
}
