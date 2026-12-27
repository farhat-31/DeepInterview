"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Slim top-of-page progress bar for client-side navigations.
 *
 * Next's App Router has no navigation-start event, so we start on a click of
 * any same-origin <a> that leads to a different path, trickle toward ~90%,
 * and complete when `usePathname()` changes. A safety timeout hides the bar
 * if a navigation never lands (e.g. it was cancelled).
 */
export function RouteProgress() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const trickle = useRef<number | null>(null);
  const safety = useRef<number | null>(null);
  const active = useRef(false);

  function clearTimers() {
    if (trickle.current != null) window.clearInterval(trickle.current);
    if (safety.current != null) window.clearTimeout(safety.current);
    trickle.current = null;
    safety.current = null;
  }

  function finish() {
    if (!active.current) return;
    active.current = false;
    clearTimers();
    setProgress(1);
    window.setTimeout(() => setVisible(false), 250);
    window.setTimeout(() => setProgress(0), 550);
  }

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href || a.target === "_blank" || a.hasAttribute("download"))
        return;
      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;

      active.current = true;
      clearTimers();
      setVisible(true);
      setProgress(0.12);
      trickle.current = window.setInterval(() => {
        setProgress((p) => (p < 0.9 ? p + (0.9 - p) * 0.12 : p));
      }, 220);
      safety.current = window.setTimeout(finish, 10000);
    }
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <div
      aria-hidden
      className="route-progress"
      style={{
        transform: `scaleX(${progress})`,
        opacity: visible ? 1 : 0,
      }}
    />
  );
}
