"use client";

import { type CSSProperties, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  projectIndexPath,
  projectPreviewImage,
  type ProjectIndexItem,
} from "@/lib/projectindex";
import ProjectPreview, { useProjectPreviewGroup } from "./projectPreview";
import styles from "./projectList.module.scss";

type ProjectListProps = {
  projects: ProjectIndexItem[];
};

const MORE_LABEL = "More";

export default function ProjectList({ projects }: ProjectListProps) {
  const [activeType, setActiveType] = useState("all");
  const [visibleCount, setVisibleCount] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const filtersRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const hasMountedFilters = useRef(false);
  const positionIndicatorRef = useRef<((animate: boolean) => void) | null>(null);
  const previews = useProjectPreviewGroup();

  const sortedProjects = [...projects].sort(
    (a, b) =>
      Number(b.year) - Number(a.year) ||
      b.year.localeCompare(a.year, undefined, { numeric: true }),
  );
  const types = useMemo(
    () => [...new Set(sortedProjects.map((project) => project.category))],
    [projects],
  );
  const filterTypes = useMemo(() => ["all", ...types], [types]);
  const shownCount = visibleCount ?? filterTypes.length;
  const visibleTypes = filterTypes.slice(0, shownCount);
  const overflowTypes = filterTypes.slice(shownCount);
  const overflowHasActive = overflowTypes.includes(activeType);
  const list =
    activeType === "all"
      ? sortedProjects
      : sortedProjects.filter((project) => project.category === activeType);

  useLayoutEffect(() => {
    const filters = filtersRef.current;
    const indicator = indicatorRef.current;
    if (!filters || !indicator) return;

    const positionIndicator = (animate: boolean) => {
      const activeButton = filters.querySelector<HTMLButtonElement>(
        'button[aria-pressed="true"]',
      );
      if (!activeButton) return;

      const filtersBox = filters.getBoundingClientRect();
      const buttonBox = activeButton.getBoundingClientRect();
      const nextPosition = {
        x: buttonBox.left - filtersBox.left,
        y: buttonBox.top - filtersBox.top,
        width: buttonBox.width,
        height: buttonBox.height,
        autoAlpha: 1,
      };

      if (
        !animate ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        gsap.set(indicator, nextPosition);
        return;
      }

      gsap.to(indicator, {
        ...nextPosition,
        duration: 0.7,
        ease: "power4.inOut",
        overwrite: "auto",
      });
    };

    positionIndicatorRef.current = positionIndicator;
    positionIndicator(false);
    filters.dataset.ready = "true";

    const handleResize = () => positionIndicator(false);
    const observer = new ResizeObserver(handleResize);
    observer.observe(filters);
    window.addEventListener("resize", handleResize);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
      gsap.killTweensOf(indicator);
      positionIndicatorRef.current = null;
      delete filters.dataset.ready;
    };
  }, []);

  useLayoutEffect(() => {
    const row = filtersRef.current;
    const measure = measureRef.current;
    if (!row || !measure) return;

    const fit = () => {
      const pills = [...measure.querySelectorAll<HTMLElement>("[data-measure-pill]")];
      const more = measure.querySelector<HTMLElement>("[data-measure-more]");
      if (!more || pills.length === 0) return;

      const styles = getComputedStyle(measure);
      const gap = Number.parseFloat(styles.columnGap || styles.gap) || 0;
      const available = row.clientWidth;
      const moreWidth = more.offsetWidth;
      let used = 0;
      let count = pills.length;

      for (let index = 0; index < pills.length; index += 1) {
        const width = pills[index].offsetWidth;
        const gapBefore = index === 0 ? 0 : gap;
        const needsMore = index < pills.length - 1;
        const reserve = needsMore ? gap + moreWidth : 0;
        if (used + gapBefore + width + reserve > available + 0.5) {
          count = index;
          break;
        }
        used += gapBefore + width;
      }

      setVisibleCount((current) => (current === count ? current : count));
      if (count === pills.length) setMenuOpen(false);
    };

    let cancelled = false;
    const runFit = () => {
      if (!cancelled) fit();
    };

    runFit();
    const observer = new ResizeObserver(runFit);
    observer.observe(row);
    document.fonts?.ready.then(runFit);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [filterTypes]);

  useEffect(() => {
    if (!menuOpen) return;

    const closeOnPointer = (event: PointerEvent) => {
      if (!moreRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const closeOnKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("pointerdown", closeOnPointer);
    window.addEventListener("keydown", closeOnKey);
    return () => {
      window.removeEventListener("pointerdown", closeOnPointer);
      window.removeEventListener("keydown", closeOnKey);
    };
  }, [menuOpen]);

  useLayoutEffect(() => {
    if (!hasMountedFilters.current) {
      hasMountedFilters.current = true;
      return;
    }

    positionIndicatorRef.current?.(true);
  }, [activeType, shownCount, menuOpen]);

  return (
    <div className={styles.index}>
      <nav className={styles.filters} aria-label="Filter projects by type">
        <span className={styles.filterLabel}>Type</span>
        <div ref={filtersRef} className={styles.pills}>
          <span
            ref={indicatorRef}
            className={styles.pillIndicator}
            aria-hidden="true"
          />
          {visibleTypes.map((type) => {
            const isActive = activeType === type;
            return (
              <button
                key={type}
                type="button"
                className={`${styles.pill}${isActive ? ` ${styles.pillActive}` : ""}`}
                aria-pressed={isActive}
                onClick={() => setActiveType(type)}
              >
                <span className={styles.pillLabel}>{type === "all" ? "All" : type}</span>
              </button>
            );
          })}
          {overflowTypes.length > 0 ? (
            <div className={styles.more} ref={moreRef}>
              <button
                type="button"
                className={`${styles.pill}${overflowHasActive ? ` ${styles.pillActive}` : ""}`}
                aria-pressed={overflowHasActive}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label={
                  overflowHasActive
                    ? `More types, ${activeType} selected`
                    : "More types"
                }
                onClick={() => setMenuOpen((open) => !open)}
              >
                <span className={styles.pillLabel}>{MORE_LABEL}</span>
              </button>
              {menuOpen ? (
                <div className={styles.menu} role="menu">
                  {overflowTypes.map((type) => {
                    const isActive = activeType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        className={`${styles.menuItem}${isActive ? ` ${styles.menuItemActive}` : ""}`}
                        role="menuitemradio"
                        aria-checked={isActive}
                        onClick={() => {
                          setActiveType(type);
                          setMenuOpen(false);
                        }}
                      >
                        {type === "all" ? "All" : type}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
        <div ref={measureRef} className={styles.measure} aria-hidden="true">
          {filterTypes.map((type) => (
            <button key={type} type="button" className={styles.pill} data-measure-pill tabIndex={-1}>
              <span className={styles.pillLabel}>{type === "all" ? "All" : type}</span>
            </button>
          ))}
          <button type="button" className={styles.pill} data-measure-more tabIndex={-1}>
            <span className={styles.pillLabel}>{MORE_LABEL}</span>
          </button>
        </div>
      </nav>

      <ol className={styles.list} aria-live="polite">
        {list.map((project, index) => {
          const preview = projectPreviewImage(project);
          const binding = previews.bind(project.slug);

          return (
            <li key={project.slug}>
              <Link
                href={projectIndexPath(project.slug)}
                className={styles.row}
                data-previewing={binding.previewing ? "true" : undefined}
                style={
                  {
                    "--row-delay": `${Math.min(index * 45, 240)}ms`,
                  } as CSSProperties
                }
                onPointerEnter={binding.onPointerEnter}
                onPointerLeave={binding.onPointerLeave}
                onFocus={binding.onFocus}
                onBlur={binding.onBlur}
              >
                <span className={styles.number}>
                  ({String(index + 1).padStart(2, "0")})
                </span>
                <span className={styles.title}>{project.title}</span>
                <span className={styles.category}>{project.category}</span>
                <time dateTime={project.year}>{project.year}</time>
                {preview ? (
                  <ProjectPreview
                    ref={binding.ref}
                    src={preview.src}
                    alt={preview.alt}
                    onRest={binding.onRest}
                  />
                ) : null}
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
