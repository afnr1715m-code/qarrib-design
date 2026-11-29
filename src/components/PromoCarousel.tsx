import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PROMO_SLIDES } from "../data/mock";

const AUTO_ADVANCE_MS = 4500;

export default function PromoCarousel() {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const timerRef = useRef<number | undefined>(undefined);
  const reducedMotion =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (reducedMotion) return;
    timerRef.current = window.setInterval(() => {
      setIndex((i) => (i + 1) % PROMO_SLIDES.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timerRef.current);
  }, [reducedMotion]);

  function goTo(i: number) {
    window.clearInterval(timerRef.current);
    setIndex(i);
  }

  return (
    <div className="px-5">
      <div className="relative h-36 overflow-hidden rounded-3xl">
        <div
          className="flex h-full transition-transform duration-500 ease-out"
          style={{ transform: `translateX(${index * 100}%)` }}
        >
          {PROMO_SLIDES.map((slide) => (
            <div key={slide.id} className="relative h-full w-full shrink-0">
              <img src={slide.image} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/30 to-transparent" />
              <div className="absolute inset-y-0 end-0 flex max-w-[68%] flex-col justify-center gap-2.5 px-5">
                <span className="text-caption font-bold text-terracotta-soft">{slide.eyebrow}</span>
                <p className="text-h3 text-white">{slide.title}</p>
                <button
                  type="button"
                  onClick={() => navigate("/explore")}
                  className="w-fit rounded-full bg-deep-green px-4 py-1.5 text-body-sm font-bold text-white transition-transform active:scale-95"
                >
                  تسوّق الآن
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="absolute bottom-3 start-1/2 flex -translate-x-1/2 gap-1.5">
          {PROMO_SLIDES.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`الشريحة ${i + 1}`}
              onClick={() => goTo(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === index ? "w-5 bg-white" : "w-1.5 bg-white/50"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
