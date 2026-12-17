import gsap from "gsap";
import { normalizePath } from "@/lib/navLinks";

/** Page reveal starts while the selected menu row is still clearing. */
export const MENU_REVEAL_DELAY = 0.32;

export const NAV_FOLLOW_EVENT = "site-nav:follow";

export type NavFollowDetail = {
  href: string;
  origin: HTMLElement | null;
};

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function pathFromHref(href: string) {
  try {
    return normalizePath(new URL(href, window.location.origin).pathname);
  } catch {
    return normalizePath(href.split(/[?#]/)[0] || "/");
  }
}

/** Stash a reveal delay across the Next.js route swap (read once on the new page). */
export function setRevealDelay(delay = 0) {
  document.documentElement.dataset.revealDelay = String(delay);
}

export function takeRevealDelay(fallback = 0) {
  const raw = document.documentElement.dataset.revealDelay;
  delete document.documentElement.dataset.revealDelay;
  if (raw == null || raw === "") return fallback;
  const value = Number(raw);
  return Number.isFinite(value) ? value : fallback;
}

/** Slide the current view out before a navigation that is not covered by the menu. */
export function leaveSiteView(panel: HTMLElement) {
  if (prefersReducedMotion()) return Promise.resolve();

  return new Promise<void>((resolve) => {
    gsap.killTweensOf(panel);
    gsap.to(panel, {
      autoAlpha: 0,
      y: 32,
      duration: 0.42,
      ease: "power3.in",
      overwrite: "auto",
      onComplete: () => resolve(),
    });
  });
}

/**
 * Menu-link exit from origin/main: the chosen row claims the panel,
 * neighbors collapse, then the panel hands off to the page underneath.
 * Call this inside a gsap.context so the tweens are reverted on cleanup.
 */
export function playSelectionClose(
  menu: HTMLElement,
  backdrop: HTMLElement,
  selected: HTMLElement,
  onComplete: () => void,
) {
  const rows = gsap.utils.toArray<HTMLElement>(".nav-menu__row", menu);
  if (!rows.includes(selected)) {
    onComplete();
    return null;
  }

  const selectedIndex = rows.indexOf(selected);
  const selectedText = gsap.utils.toArray<HTMLElement>(".reveal-line__inner", selected);
  const selectedIcon = selected.querySelector<HTMLElement>(".nav-menu__icon");
  const selectedLabel = selected.querySelector<HTMLElement>(".nav-menu__label-inner");
  const neighbors = rows
    .map((row, index) => ({ row, dist: Math.abs(index - selectedIndex) }))
    .filter(({ row }) => row !== selected)
    .sort((a, b) => a.dist - b.dist);

  selected.classList.add("is-selecting");

  const tl = gsap.timeline({
    defaults: { ease: "power3.in" },
    onComplete: () => {
      selected.classList.remove("is-selecting");
      onComplete();
    },
  });

  tl.to(selected, { flexGrow: 1.35, duration: 0.55, ease: "power3.out" }, 0);

  if (selectedLabel) {
    const originX = selected.classList.contains("nav-menu__row--left") ? "0% 50%" : "100% 50%";
    tl.fromTo(
      selectedLabel,
      { scale: 1 },
      { scale: 1.04, duration: 0.45, ease: "power3.out", transformOrigin: originX },
      0,
    );
  }

  if (selectedIcon) {
    tl.to(selectedIcon, { scale: 1.15, duration: 0.45, ease: "back.out(1.6)" }, 0.05);
  }

  neighbors.forEach(({ row }, index) => {
    const rowText = gsap.utils.toArray<HTMLElement>(".reveal-line__inner", row).reverse();
    const rowIcon = row.querySelector<HTMLElement>(".nav-menu__icon");
    const start = 0.06 + index * 0.07;

    tl.to(
      row,
      {
        flexGrow: 0.001,
        flexBasis: 0,
        minHeight: 0,
        autoAlpha: 0,
        duration: 0.5,
        ease: "power3.inOut",
      },
      start,
    );
    tl.to(rowText, { yPercent: 110, duration: 0.55, stagger: 0.04, ease: "power4.in" }, start);
    if (rowIcon) {
      tl.to(rowIcon, { autoAlpha: 0, scale: 0.5, y: -10, duration: 0.35 }, start);
    }
  });

  const selectExit = 0.48;
  tl.to(
    selectedText,
    { yPercent: -110, duration: 0.55, stagger: 0.05, ease: "power4.in" },
    selectExit,
  );
  if (selectedIcon) {
    tl.to(selectedIcon, { autoAlpha: 0, scale: 1.3, y: -20, duration: 0.4 }, selectExit);
  }
  if (selectedLabel) {
    tl.to(selectedLabel, { scale: 1, duration: 0.35, ease: "power2.in" }, selectExit);
  }

  const panelAt = selectExit + 0.22;
  tl.to(backdrop, { yPercent: -100, duration: 0.85, ease: "power4.inOut" }, panelAt);
  tl.to(menu, { yPercent: 100, duration: 0.85, ease: "power4.inOut" }, panelAt);

  return tl;
}
