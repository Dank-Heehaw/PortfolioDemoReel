"use client";

import { useEffect } from "react";

export default function ExternalSiteTip() {
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let floater: HTMLDivElement | null = null;

    const moveFloater = (event: PointerEvent) => {
      if (floater) {
        floater.style.left = `${event.clientX}px`;
        floater.style.top = `${event.clientY}px`;
      }
    };

    const showFloater = (event: PointerEvent) => {
      if (floater) return;

      floater = document.createElement("div");
      floater.className = "archive-card__external-floater";

      const tip = document.createElement("span");
      tip.className = "archive-card__external-tip";
      tip.textContent = "External site";
      floater.appendChild(tip);
      document.body.appendChild(floater);
      moveFloater(event);
    };

    const hideFloater = () => {
      floater?.remove();
      floater = null;
    };

    const links = document.querySelectorAll<HTMLAnchorElement>(
      '.archive-card__link[target="_blank"]',
    );

    links.forEach((link) => {
      link.addEventListener("pointerenter", showFloater);
      link.addEventListener("pointermove", moveFloater);
      link.addEventListener("pointerleave", hideFloater);
    });

    return () => {
      links.forEach((link) => {
        link.removeEventListener("pointerenter", showFloater);
        link.removeEventListener("pointermove", moveFloater);
        link.removeEventListener("pointerleave", hideFloater);
      });
      hideFloater();
    };
  }, []);

  return null;
}
