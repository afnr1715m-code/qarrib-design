import { useState, type ImgHTMLAttributes } from "react";
import { ImageOff } from "lucide-react";

/** An <img> that swaps to a quiet placeholder (same size, brand beige) when
 * the image is missing or fails to load, instead of a broken-image icon. */
export default function SafeImage({ src, alt = "", className = "", ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span role="img" aria-label={alt || "صورة غير متوفرة"} className={`flex items-center justify-center bg-warm-beige text-ink-muted/60 ${className}`}>
        <ImageOff size={22} strokeWidth={1.5} />
      </span>
    );
  }
  return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} {...props} />;
}
