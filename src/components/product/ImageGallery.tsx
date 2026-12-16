import { useState } from "react";
import SafeImage from "../ui/SafeImage";

export default function ImageGallery({ images, alt = "" }: { images: string[]; alt?: string }) {
  const [index, setIndex] = useState(0);
  return (
    <div>
      <div className="h-72 w-full overflow-hidden bg-warm-beige">
        <div
          className="flex h-full transition-transform duration-300 ease-out"
          style={{ transform: `translateX(${index * 100}%)` }}
        >
          {images.length === 0 && <SafeImage src="" alt={alt} className="h-full w-full shrink-0" />}
          {images.map((src, i) => (
            <SafeImage
              key={i}
              src={src}
              alt={images.length > 1 ? `${alt} — صورة ${i + 1}` : alt}
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : undefined}
              className="h-full w-full shrink-0 object-cover"
            />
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
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full transition-all ${i === index ? "w-5 bg-deep-green" : "w-1.5 bg-line"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
