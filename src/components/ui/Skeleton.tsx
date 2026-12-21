export default function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-md bg-warm-beige/70 ${className}`} />;
}

/** Same footprint as ProductCard (square image + two text lines + price), so
 * swapping skeleton → card causes no layout shift. Size comes from the grid. */
export function ProductCardSkeleton({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <Skeleton className="aspect-square w-full rounded-2xl" />
      <Skeleton className="mt-2.5 h-3.5 w-3/4 rounded-full" />
      <Skeleton className="mt-2 h-3 w-1/2 rounded-full" />
      <Skeleton className="mt-2 h-3.5 w-1/3 rounded-full" />
    </div>
  );
}

/** Same footprint as ProjectCard (and, with compactOnMobile, as its small phone card). */
export function ProjectCardSkeleton({
  className = "w-56 shrink-0",
  compactOnMobile = false,
  compactClassName = "w-[calc((100vw-3.5rem)/3)] shrink-0",
}: {
  className?: string;
  compactOnMobile?: boolean;
  compactClassName?: string;
}) {
  return (
    <>
      {compactOnMobile && (
        <div className={`md:hidden ${compactClassName}`}>
          <Skeleton className="aspect-square w-full rounded-2xl" />
          <Skeleton className="mt-2 h-3 w-4/5 rounded-full" />
          <Skeleton className="mt-1.5 h-2.5 w-12 rounded-full" />
        </div>
      )}
      <ProjectCardSkeletonFull className={`${compactOnMobile ? "hidden md:block" : ""} ${className}`} />
    </>
  );
}

function ProjectCardSkeletonFull({ className }: { className: string }) {
  return (
    <div className={`overflow-hidden rounded-2xl bg-white shadow-card ${className}`}>
      <Skeleton className="h-32 w-full rounded-none" />
      <div className="p-3.5">
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
          <Skeleton className="h-4 w-28 rounded-full" />
        </div>
        <Skeleton className="mt-3 h-3 w-24 rounded-full" />
        <Skeleton className="mt-2 h-3 w-full rounded-full" />
      </div>
    </div>
  );
}

export function ReviewCardSkeleton() {
  return (
    <div className="w-72 shrink-0 rounded-2xl border border-line bg-white p-4">
      <Skeleton className="h-4 w-24 rounded-full" />
      <Skeleton className="mt-2 h-3 w-4/5 rounded-full" />
      <Skeleton className="mt-3 h-3 w-full rounded-full" />
      <Skeleton className="mt-2 h-3 w-2/3 rounded-full" />
    </div>
  );
}

/** Full-page placeholder for a shop/product page whose data is still loading
 * (shown instead of "page not found" on a direct visit or refresh). */
export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:px-8" aria-busy="true" aria-label="جارٍ التحميل">
      <Skeleton className="h-56 w-full rounded-2xl md:h-72" />
      <Skeleton className="mt-5 h-7 w-48 rounded-full" />
      <Skeleton className="mt-3 h-4 w-32 rounded-full" />
      <Skeleton className="mt-6 h-4 w-full rounded-full" />
      <Skeleton className="mt-2 h-4 w-5/6 rounded-full" />
    </div>
  );
}
