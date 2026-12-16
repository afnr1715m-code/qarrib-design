import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useBannersStore } from "../store/bannersStore";

const AUTO_ADVANCE_MS = 4500;

export default function PromoCarousel() {
  const navigate = useNavigate();
  const banners = useBannersStore((s) => s.banners);
  const [index, setIndex] = useState(0);
  const timerRef = useRef<number | undefined>(undefined);
  const reducedMotion =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (reducedMotion || banners.length <= 1) return;
    timerRef.current = window.setInterval(() => {
      setIndex((i) => (i + 1) % banners.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timerRef.current);
  }, [reducedMotion, banners.length]);

  function goTo(i: number) {
    window.clearInterval(timerRef.current);
    setIndex(i);
  }

  if (banners.length === 0) return null;

  return (
    <div className="relative h-56 overflow-hidden rounded-3xl sm:h-72 md:h-80">
      <div
        className="flex h-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(${index * 100}%)` }}
      >
        {banners.map((banner) => (
          <div key={banner.id} className="relative h-full w-full shrink-0">
            <img src={banner.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/30 to-transparent" />
            <div className="absolute inset-y-0 end-0 flex max-w-[70%] flex-col justify-center gap-3 px-6 sm:px-8">
              <p className="text-h2 sm:text-display text-white">{banner.title}</p>
              <button
                type="button"
                onClick={() => navigate(banner.linkTo)}
                className="w-fit rounded-full bg-deep-green px-5 py-2 text-body-sm font-bold text-white transition-transform active:scale-95"
              >
                {banner.linkLabel}
              </button>
            </div>
          </div>
        ))}
      </div>

      {banners.length > 1 && (
        <div className="absolute bottom-3 start-1/2 flex -translate-x-1/2 gap-1.5">
          {banners.map((banner, i) => (
            <button
              key={banner.id}
              type="button"
              aria-label={`الشريحة ${i + 1}`}
              onClick={() => goTo(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === index ? "w-5 bg-white" : "w-1.5 bg-white/50"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
