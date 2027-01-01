"use client";

import { useEffect } from "react";

/** Blur the homepage section under the footer as the footer covers it. */
export default function FooterOverlap() {
  useEffect(() => {
    const footer = document.getElementById("footer");
    if (!footer) return;

    const section = () => document.querySelector<HTMLElement>("[data-footer-overlap]");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.style.setProperty("--overlap-blur", "0px");
      return;
    }

    const updateBlur = () => {
      if (!section()) return;
      const progress = Math.min(
        1,
        Math.max(0, (window.innerHeight - footer.getBoundingClientRect().top) / window.innerHeight),
      );
      document.documentElement.style.setProperty("--overlap-blur", `${(progress * 12).toFixed(2)}px`);
    };

    updateBlur();
    window.addEventListener("scroll", updateBlur, { passive: true });
    window.addEventListener("resize", updateBlur);

    return () => {
      window.removeEventListener("scroll", updateBlur);
      window.removeEventListener("resize", updateBlur);
      document.documentElement.style.removeProperty("--overlap-blur");
    };
  }, []);

  return null;
}
