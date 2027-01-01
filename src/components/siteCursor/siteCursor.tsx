"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import "./siteCursor.scss";

const INTERACTIVE =
  "a, button, [data-menu-toggle], [data-menu-close], [data-nav], [data-menu-work]";

/**
 * Custom ring cursor for fine pointers.
 * Resting state = small ink ring (no plus). Hover = larger ring + optional orange cross.
 * Skipped on touch / reduced-motion.
 *
 * Original bindCursor from main (src/lib/cursor.js), mounted as a component.
 */
export default function SiteCursor() {
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const enabled = !pathname.startsWith("/studio");

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enabled) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    document.documentElement.classList.add("has-custom-cursor");

    const move = (event: PointerEvent) => {
      root.style.left = `${event.clientX}px`;
      root.style.top = `${event.clientY}px`;
    };

    const onOver = (event: MouseEvent) => {
      const target = event.target;
      const hit = target instanceof Element && target.closest(INTERACTIVE);
      root.classList.toggle("is-hover", Boolean(hit));
    };

    const onDown = () => root.classList.add("is-down");
    const onUp = () => root.classList.remove("is-down");

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.documentElement.classList.remove("has-custom-cursor");
      root.classList.remove("is-hover", "is-down");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={rootRef} className="site-cursor" aria-hidden="true">
      <span className="site-cursor__ring" />
    </div>
  );
}
