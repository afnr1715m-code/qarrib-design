export default function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-warm-beige/70 ${className}`} />;
}

export function ProductCardSkeleton() {
  return (
    <div className="w-40 shrink-0">
      <Skeleton className="h-40 w-40 rounded-2xl" />
      <Skeleton className="mt-2.5 h-3.5 w-32 rounded-full" />
      <Skeleton className="mt-2 h-3.5 w-20 rounded-full" />
    </div>
  );
}
