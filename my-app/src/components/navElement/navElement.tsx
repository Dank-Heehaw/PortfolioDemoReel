"use client";

/**
 * Fullscreen menu — markup + motion timing from origin/main
 * (Dank-Heehaw/PortfolioDemoReel SiteMenu + bindSiteNav).
 */

import { usePathname, useRouter } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { MenuIcon } from "@/components/MenuIcons";
import { MENU, menuCurrentFor, routeIdFromPath, type MenuItem } from "@/lib/routes";
import "./navMenu.scss";

function MenuRowInner({
  align,
  label,
  meta,
  icon,
}: {
  align: "left" | "right";
  label: string;
  meta: string;
  icon?: string;
}) {
  const copy = (
    <span className="nav-menu__label-wrap">
      <span className="nav-menu__label reveal-line">
        <span className="nav-menu__label-inner reveal-line__inner">{label}</span>
      </span>
      <span className="nav-menu__meta reveal-line">
        <span className="reveal-line__inner">/ {meta}</span>
      </span>
    </span>
  );
  const glyph = icon ? (
    <span className="nav-menu__icon-slot">
      <MenuIcon name={icon} />
    </span>
  ) : null;
  const inner =
    align === "left" ? (
      <>
        {copy}
        {glyph}
      </>
    ) : (
      <>
        {glyph}
        {copy}
      </>
    );

  return <span className="nav-menu__row-inner">{inner}</span>;
}

function MenuRow({
  item,
  current,
  onNavigate,
}: {
  item: MenuItem;
  current: string;
  onNavigate: (href: string) => void;
}) {
  const active = item.id === current;
  const alignClass = item.align === "left" ? "nav-menu__row--left" : "nav-menu__row--right";
  const href = item.id === "contact" ? "#footer" : item.path;

  return (
    <a
      className={`nav-menu__row ${alignClass}`}
      href={href}
      data-nav
      data-menu-close
      {...(active ? { "aria-current": "page" as const } : {})}
      onClick={(event) => {
        event.preventDefault();
        onNavigate(href);
      }}
    >
      <MenuRowInner align={item.align} label={item.label} meta={item.meta} icon={item.icon} />
    </a>
  );
}

type NavElementProps = {
  open: boolean;
  onClose: () => void;
};

export default function NavElement({ open, onClose }: NavElementProps) {
  const pathname = usePathname();
  const router = useRouter();
  const current = menuCurrentFor(routeIdFromPath(pathname));
  const menuRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const openRef = useRef(false);

  const handleNavigate = (href: string) => {
    onClose();
    if (href.startsWith("#")) {
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    router.push(href);
  };

  useLayoutEffect(() => {
    const menu = menuRef.current;
    const backdrop = document.querySelector<HTMLElement>("[data-nav-backdrop]");
    const header = document.querySelector<HTMLElement>("header");
    if (!menu || !backdrop) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rows = gsap.utils.toArray<HTMLElement>(".nav-menu__row", menu);
    const icons = gsap.utils.toArray<HTMLElement>(".nav-menu__row .nav-menu__icon", menu);
    const lineInners = gsap.utils.toArray<HTMLElement>(
      ".nav-menu__row .reveal-line__inner",
      menu,
    );

    const panelDuration = 0.85;
    const panelEase = "power4.inOut";
    const textDuration = 0.85;
    const textEase = "power4.out";
    const textStart = 0.48;
    const rowStagger = 0.1;
    const lineStagger = 0.08;

    const setNavHeight = () => {
      const height = header?.offsetHeight || 72;
      document.documentElement.style.setProperty("--nav-height", `${height}px`);
    };
    setNavHeight();
    window.addEventListener("resize", setNavHeight);

    const killTimeline = () => {
      timelineRef.current?.kill();
      timelineRef.current = null;
      gsap.killTweensOf([menu, backdrop, ...rows, ...icons, ...lineInners]);
    };

    const resetClosedVisuals = () => {
      if (reduce) return;
      gsap.set(lineInners, { yPercent: 110 });
      gsap.set(icons, { scale: 0.6, y: -12, autoAlpha: 0 });
      gsap.set(backdrop, { yPercent: -100 });
      gsap.set(menu, { yPercent: 100 });
    };

    if (!openRef.current && !open) {
      resetClosedVisuals();
      menu.hidden = true;
      return () => {
        window.removeEventListener("resize", setNavHeight);
        killTimeline();
      };
    }

    killTimeline();
    openRef.current = open;
    document.body.classList.toggle("is-menu-open", open);

    if (open) {
      menu.hidden = false;

      if (reduce) {
        gsap.set(backdrop, { yPercent: 0 });
        gsap.set(menu, { yPercent: 0 });
        gsap.set(icons, { autoAlpha: 1, scale: 1, y: 0 });
        gsap.set(lineInners, { yPercent: 0 });
      } else {
        resetClosedVisuals();
        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
          onComplete: () => {
            timelineRef.current = null;
          },
        });
        timelineRef.current = tl;

        tl.to(backdrop, { yPercent: 0, duration: panelDuration, ease: panelEase }, 0).to(
          menu,
          { yPercent: 0, duration: panelDuration, ease: panelEase },
          0,
        );

        rows.forEach((row, index) => {
          const rowText = gsap.utils.toArray<HTMLElement>(".reveal-line__inner", row);
          const rowIcon = row.querySelector<HTMLElement>(".nav-menu__icon");
          const start = textStart + index * rowStagger;

          tl.to(
            rowText,
            { yPercent: 0, duration: textDuration, stagger: lineStagger, ease: textEase },
            start,
          );

          if (rowIcon) {
            tl.to(
              rowIcon,
              { autoAlpha: 1, scale: 1, y: 0, duration: 0.55, ease: "back.out(1.4)" },
              start + 0.12,
            );
          }
        });
      }
    } else {
      const finishClose = () => {
        menu.hidden = true;
        resetClosedVisuals();
        timelineRef.current = null;
      };

      if (reduce) {
        gsap.set(backdrop, { yPercent: -100 });
        gsap.set(menu, { yPercent: 100 });
        finishClose();
      } else {
        const tl = gsap.timeline({
          defaults: { ease: "power3.inOut" },
          onComplete: finishClose,
        });
        timelineRef.current = tl;

        [...rows].reverse().forEach((row, index) => {
          const rowText = gsap.utils
            .toArray<HTMLElement>(".reveal-line__inner", row)
            .reverse();
          const rowIcon = row.querySelector<HTMLElement>(".nav-menu__icon");
          const start = index * 0.08;

          tl.to(
            rowText,
            { yPercent: 110, duration: textDuration, stagger: lineStagger, ease: "power4.in" },
            start,
          );

          if (rowIcon) {
            tl.to(rowIcon, { autoAlpha: 0, scale: 0.6, y: -12, duration: 0.45 }, start);
          }
        });

        tl.to(backdrop, { yPercent: -100, duration: panelDuration, ease: panelEase }, 0.2).to(
          menu,
          { yPercent: 100, duration: panelDuration, ease: panelEase },
          0.2,
        );
      }
    }

    return () => {
      window.removeEventListener("resize", setNavHeight);
      killTimeline();
      document.body.classList.remove("is-menu-open");
    };
  }, [open]);

  return (
    <div
      ref={menuRef}
      className="nav-menu"
      id="site-menu"
      data-menu
      data-menu-panel="primary"
      hidden
    >
      <nav className="nav-menu__rows" aria-label="Primary" data-menu-primary>
        {MENU.map((item) => (
          <MenuRow key={item.id} item={item} current={current} onNavigate={handleNavigate} />
        ))}
      </nav>
    </div>
  );
}
