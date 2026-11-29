import { useState } from "react";

export default function ImageGallery({ images }: { images: string[] }) {
  const [index, setIndex] = useState(0);
  return (
    <div>
      <div className="h-72 w-full overflow-hidden bg-warm-beige">
        <div
          className="flex h-full transition-transform duration-300 ease-out"
          style={{ transform: `translateX(${index * 100}%)` }}
        >
          {images.map((src, i) => (
            <img key={i} src={src} alt="" className="h-full w-full shrink-0 object-cover" />
          ))}
        </div>
      </div>
      {images.length > 1 && (
        <div className="flex justify-center gap-1.5 py-3">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`صورة ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full transition-all ${i === index ? "w-5 bg-deep-green" : "w-1.5 bg-line"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
