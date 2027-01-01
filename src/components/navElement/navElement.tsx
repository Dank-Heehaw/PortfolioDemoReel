"use client";

/**
 * Fullscreen Menu overlay.
 *
 * SiteHeader toggles `open`. When open is true we slide the panel up with GSAP.
 * Links come from `src/lib/navLinks.ts` — edit that array to change the menu.
 */

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import {
  NAV_LINKS,
  menuCurrentFor,
  normalizePath,
  routeIdFromPath,
  type NavLink,
} from "@/lib/navLinks";
import {
  MENU_REVEAL_DELAY,
  NAV_FOLLOW_EVENT,
  pathFromHref,
  playSelectionClose,
  setRevealDelay,
  type NavFollowDetail,
} from "./navMotion";
import "./navMenu.scss";

type NavElementProps = {
  open: boolean;
  onClose: () => void;
};

/** One menu row: icon + label + short meta line. */
function MenuRow({
  item,
  isCurrent,
  onNavigate,
  onPrefetch,
}: {
  item: NavLink;
  isCurrent: boolean;
  onNavigate: (href: string, row: HTMLElement | null) => void;
  onPrefetch: (href: string) => void;
}) {
  // Contact scrolls to the footer for now (no /contact page yet).
  const href = item.id === "contact" ? "#footer" : item.path;
  const sideClass =
    item.align === "left" ? "nav-menu__row--left" : "nav-menu__row--right";

  const labelBlock = (
    <span className="nav-menu__label-wrap">
      {/* reveal-line wrappers let GSAP slide the text up on open */}
      <span className="nav-menu__label reveal-line">
        <span className="nav-menu__label-inner reveal-line__inner">{item.label}</span>
      </span>
      <span className="nav-menu__meta reveal-line">
        <span className="reveal-line__inner">/ {item.meta}</span>
      </span>
    </span>
  );

  const iconBlock = (
    <span className="nav-menu__icon-slot">
      <i className={`nav-menu__icon ${item.icon}`} aria-hidden="true" />
    </span>
  );

  return (
    <a
      className={`nav-menu__row ${sideClass}`}
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      onPointerEnter={() => onPrefetch(href)}
      onFocus={() => onPrefetch(href)}
      onClick={(event) => {
        event.preventDefault();
        onNavigate(href, event.currentTarget);
      }}
    >
      <span className="nav-menu__row-inner">
        {/* Right-aligned rows put the icon on the left; left-aligned put it on the right */}
        {item.align === "right" ? (
          <>
            {iconBlock}
            {labelBlock}
          </>
        ) : (
          <>
            {labelBlock}
            {iconBlock}
          </>
        )}
      </span>
    </a>
  );
}

export default function NavElement({ open, onClose }: NavElementProps) {
  const pathname = usePathname();
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const closeOriginRef = useRef<HTMLElement | null>(null);
  const pendingNavRef = useRef<{ href: string; row: HTMLElement | null } | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Which link should show as the current page (orange label).
  const currentId = menuCurrentFor(routeIdFromPath(pathname));

  function beginSelectionClose(row: HTMLElement | null) {
    closeOriginRef.current = row;
    onCloseRef.current();
  }

  function handleNavigate(href: string, row: HTMLElement | null) {
    if (href.startsWith("#")) {
      beginSelectionClose(row);
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    const nextPath = pathFromHref(href);
    const samePage = normalizePath(pathname) === nextPath;
    if (samePage) {
      beginSelectionClose(row);
      return;
    }

    setRevealDelay(MENU_REVEAL_DELAY);
    pendingNavRef.current = { href, row };
    router.push(href);
  }

  // Route swaps stay covered until the next page is mounted, then the
  // chosen row plays the selection exit.
  useLayoutEffect(() => {
    const pending = pendingNavRef.current;
    if (!pending) return;
    if (pathFromHref(pending.href) !== normalizePath(pathname)) return;

    pendingNavRef.current = null;
    if (!open) return;
    beginSelectionClose(pending.row);
  }, [pathname, open]);

  const handleNavigateRef = useRef(handleNavigate);

  useEffect(() => {
    handleNavigateRef.current = handleNavigate;
  });

  useEffect(() => {
    const onFollow = (event: Event) => {
      const detail = (event as CustomEvent<NavFollowDetail>).detail;
      if (!detail?.href) return;
      handleNavigateRef.current(detail.href, detail.origin);
    };

    window.addEventListener(NAV_FOLLOW_EVENT, onFollow);
    return () => window.removeEventListener(NAV_FOLLOW_EVENT, onFollow);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      pendingNavRef.current = null;
      closeOriginRef.current = null;
      onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Run open / close animations whenever `open` changes.
  useLayoutEffect(() => {
    const menu = menuRef.current;
    const backdrop = document.querySelector<HTMLElement>("[data-nav-backdrop]");
    const header = document.querySelector<HTMLElement>("header");
    if (!menu || !backdrop) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const rows = gsap.utils.toArray<HTMLElement>(".nav-menu__row", menu);
    const icons = gsap.utils.toArray<HTMLElement>(".nav-menu__icon", menu);
    const textLines = gsap.utils.toArray<HTMLElement>(
      ".reveal-line__inner",
      menu,
    );

    // Inset the rows below the floating controls. The panel box itself is the
    // full viewport (top: 0), so this height is not a clip under the header.
    const syncNavHeight = () => {
      const height = header?.offsetHeight || 72;
      document.documentElement.style.setProperty("--nav-height", `${height}px`);
    };
    syncNavHeight();
    window.addEventListener("resize", syncNavHeight);

    function stopAnimation() {
      timelineRef.current?.kill();
      timelineRef.current = null;
      gsap.killTweensOf([menu, backdrop, ...rows, ...icons, ...textLines]);
    }

    // Closed resting state: the full-viewport panel is one height below the
    // screen, so the open slide crosses the header. Text stays hidden.
    function setClosedPose() {
      if (prefersReducedMotion) return;
      gsap.set(textLines, { yPercent: 110 });
      gsap.set(icons, { scale: 0.6, y: -12, autoAlpha: 0 });
      gsap.set(backdrop, { yPercent: -100 });
      gsap.set(menu, { yPercent: 100 });
    }

    stopAnimation();
    document.body.classList.toggle("is-menu-open", open);

    const origin = closeOriginRef.current;
    closeOriginRef.current = null;

    // Link choice: grow the selected row, collapse the others, then slide the panel away.
    if (!open && origin && menu.contains(origin)) {
      document.body.classList.add("is-menu-open");
      menu.hidden = false;

      if (prefersReducedMotion) {
        gsap.set(backdrop, { yPercent: -100 });
        gsap.set(menu, { yPercent: 100 });
        menu.hidden = true;
        document.body.classList.remove("is-menu-open");
        return () => {
          window.removeEventListener("resize", syncNavHeight);
          document.body.classList.remove("is-menu-open");
        };
      }

      let active = true;
      const ctx = gsap.context(() => {
        timelineRef.current = playSelectionClose(menu, backdrop, origin, () => {
          if (!active) return;
          origin.classList.remove("is-selecting");
          gsap.set(rows, {
            clearProps:
              "flexGrow,flexBasis,flexShrink,minHeight,maxHeight,height,y,yPercent,autoAlpha,opacity,visibility,scale",
          });
          menu.hidden = true;
          setClosedPose();
          document.body.classList.remove("is-menu-open");
          timelineRef.current = null;
        });
      }, menu);

      return () => {
        active = false;
        window.removeEventListener("resize", syncNavHeight);
        rows.forEach((row) => row.classList.remove("is-selecting"));
        ctx.revert();
        stopAnimation();
        document.body.classList.remove("is-menu-open");
      };
    }

    // First paint while still closed — just park everything off-screen.
    if (!open && menu.hidden) {
      setClosedPose();
      return () => {
        window.removeEventListener("resize", syncNavHeight);
        stopAnimation();
      };
    }

    if (open) {
      menu.hidden = false;
      rows.forEach((row) => row.classList.remove("is-selecting"));
      gsap.set(rows, {
        clearProps:
          "flexGrow,flexBasis,flexShrink,minHeight,maxHeight,height,autoAlpha,opacity,visibility",
      });

      if (prefersReducedMotion) {
        gsap.set(menu, { yPercent: 0 });
        gsap.set(backdrop, { yPercent: -100 });
        gsap.set(textLines, { yPercent: 0 });
        gsap.set(icons, { autoAlpha: 1, scale: 1, y: 0 });
      } else {
        setClosedPose();

        const tl = gsap.timeline({
          onComplete: () => {
            timelineRef.current = null;
          },
        });
        timelineRef.current = tl;

        // 1) Black panel slides up over the header to the top of the viewport.
        //    yPercent 0 is the element's own top (top: 0), not the header bottom.
        tl.to(backdrop, { yPercent: -100, duration: 0.85, ease: "power4.inOut" }, 0);
        tl.to(menu, { yPercent: 0, duration: 0.85, ease: "power4.inOut" }, 0);

        // 2) Each row's text and icon reveal with a stagger.
        rows.forEach((row, index) => {
          const rowText = gsap.utils.toArray<HTMLElement>(
            ".reveal-line__inner",
            row,
          );
          const rowIcon = row.querySelector<HTMLElement>(".nav-menu__icon");
          const at = 0.48 + index * 0.1;

          tl.to(
            rowText,
            { yPercent: 0, duration: 0.85, stagger: 0.08, ease: "power4.out" },
            at,
          );

          if (rowIcon) {
            tl.to(
              rowIcon,
              {
                autoAlpha: 1,
                scale: 1,
                y: 0,
                duration: 0.55,
                ease: "back.out(1.4)",
              },
              at + 0.12,
            );
          }
        });
      }
    } else {
      // Closing: reverse the reveals, then slide the panel away.
      document.body.classList.add("is-menu-open");

      const finishClose = () => {
        menu.hidden = true;
        setClosedPose();
        document.body.classList.remove("is-menu-open");
        timelineRef.current = null;
      };

      if (prefersReducedMotion) {
        gsap.set(backdrop, { yPercent: -100 });
        gsap.set(menu, { yPercent: 100 });
        finishClose();
      } else {
        const tl = gsap.timeline({ onComplete: finishClose });
        timelineRef.current = tl;

        [...rows].reverse().forEach((row, index) => {
          const rowText = gsap.utils
            .toArray<HTMLElement>(".reveal-line__inner", row)
            .reverse();
          const rowIcon = row.querySelector<HTMLElement>(".nav-menu__icon");
          const at = index * 0.08;

          tl.to(
            rowText,
            {
              yPercent: 110,
              duration: 0.85,
              stagger: 0.08,
              ease: "power4.in",
            },
            at,
          );

          if (rowIcon) {
            tl.to(
              rowIcon,
              { autoAlpha: 0, scale: 0.6, y: -12, duration: 0.45 },
              at,
            );
          }
        });

        tl.to(
          backdrop,
          { yPercent: -100, duration: 0.85, ease: "power4.inOut" },
          0.2,
        );
        tl.to(
          menu,
          { yPercent: 100, duration: 0.85, ease: "power4.inOut" },
          0.2,
        );
      }
    }

    return () => {
      window.removeEventListener("resize", syncNavHeight);
      stopAnimation();
      document.body.classList.remove("is-menu-open");
    };
  }, [open]);

  return (
    <div
      ref={menuRef}
      className="nav-menu"
      id="site-menu"
      hidden
    >
      <nav className="nav-menu__rows" aria-label="Primary">
        {NAV_LINKS.map((item) => (
          <MenuRow
            key={item.id}
            item={item}
            isCurrent={item.id === currentId}
            onNavigate={handleNavigate}
            onPrefetch={(href) => {
              if (href.startsWith("/")) router.prefetch(href);
            }}
          />
        ))}
      </nav>
    </div>
  );
}
