import { cn } from "@/lib/cn";

/** Shimmering placeholder block. Size it with Tailwind (`h-4 w-40`). */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("skeleton", className)} />;
}

/**
 * Generic page skeleton used by route `loading.tsx` files: a header, a hero
 * row and a grid of cards, so navigation shows structure instantly instead of
 * a blank screen while the server component streams.
 */
export function PageSkeleton({
  label = "Loading",
  cards = 4,
}: {
  label?: string;
  cards?: number;
}) {
  return (
    <main
      role="status"
      aria-live="polite"
      className="anim-fade-in mx-auto w-full max-w-6xl px-4 py-10 sm:px-6"
    >
      <span className="sr-only">{label}</span>
      <Skeleton className="h-3 w-28" />
      <Skeleton className="mt-4 h-10 w-2/3 max-w-md" />
      <Skeleton className="mt-3 h-4 w-1/2 max-w-sm" />
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <Skeleton className="h-44 rounded-card md:row-span-2 md:h-auto" />
        {Array.from({ length: cards }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-card" />
        ))}
      </div>
      <Skeleton className="mt-6 h-64 rounded-card" />
    </main>
  );
}
