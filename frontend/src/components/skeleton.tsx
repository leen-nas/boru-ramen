// Generic pulsing placeholder block. Client-fetched pages (profile,
// reservations, order tracking) compose these into layout-shaped
// skeletons instead of showing blank white while the request is in
// flight — `animate-pulse` is a plain Tailwind/CSS animation, no JS cost.
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-lg bg-border/70 ${className}`} />
  );
}

export function SkeletonText({ className = "" }: { className?: string }) {
  return <Skeleton className={`h-3.5 ${className}`} />;
}
