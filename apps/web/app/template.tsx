import type { ReactNode } from "react";

/**
 * Templates re-mount on every navigation (unlike layouts), so each route gets
 * a short fade-and-rise entrance. Gated by `prefers-reduced-motion` in CSS.
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="anim-page-in">{children}</div>;
}
