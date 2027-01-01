"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { prefersReducedMotion, takeRevealDelay } from "./navMotion";
import styles from "./pageTransition.module.scss";

/**
 * Enter animation for client navigations.
 * The first visit stays put under the loader; later route changes rise in.
 * A transform on this wrapper would trap the sticky home hero, so it is cleared
 * when the tween finishes.
 */
export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const lastPath = useRef<string | null>(null);

  useLayoutEffect(() => {
    const view = ref.current;
    if (!view) return;

    const previous = lastPath.current;
    lastPath.current = pathname;

    if (prefersReducedMotion() || pathname.startsWith("/studio")) {
      takeRevealDelay(0);
      gsap.set(view, { autoAlpha: 1, y: 0, clearProps: "transform,opacity,visibility" });
      return;
    }

    // Same path also covers Strict Mode's extra effect pass, so the first
    // visit does not fade out from under the loader.
    if (previous === null || previous === pathname) {
      takeRevealDelay(0);
      gsap.set(view, { autoAlpha: 1, y: 0, clearProps: "transform" });
      return;
    }

    const delay = takeRevealDelay(0);
    const ctx = gsap.context(() => {
      gsap.killTweensOf(view);
      gsap.fromTo(
        view,
        { autoAlpha: 0, y: 28 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.75,
          delay,
          ease: "power3.out",
          overwrite: "auto",
          onComplete: () => {
            gsap.set(view, { clearProps: "transform" });
          },
        },
      );
    }, view);

    return () => ctx.revert();
  }, [pathname]);

  return (
    <div ref={ref} className={styles.root} data-site-view>
      {children}
    </div>
  );
}
