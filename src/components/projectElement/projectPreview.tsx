"use client";

import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import gsap from "gsap";
import styles from "./projectPreview.module.scss";

/** Same offsets, scales, and eases as origin/main `bindJournalLinkPreview`. */
const OFFSET_X = 18;
const OFFSET_Y = 14;
const REST_SCALE = 0.84;
const START_SCALE = 0.78;
const MOTION_PROPS = "scale,opacity,autoAlpha,visibility";

export type ProjectPreviewProps = {
  src: string;
  alt: string;
  /** Called when the reveal has fully hidden, including an interrupted fade. */
  onRest?: () => void;
};

export type ProjectPreviewHandle = {
  /** Reveal at a viewport point. Repeating this while open only follows. */
  show: (x: number, y: number) => void;
  /** Ease toward a viewport point while the preview is visible or fading out. */
  move: (x: number, y: number) => void;
  /** Fade and scale out. The pointer can still move the image during the fade. */
  hide: () => void;
  /** Drop the image immediately so another row can take over. */
  dismiss: () => void;
};

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const ProjectPreview = forwardRef<ProjectPreviewHandle, ProjectPreviewProps>(
  function ProjectPreview({ src, alt, onRest }, ref) {
    const figureRef = useRef<HTMLElement>(null);
    const onRestRef = useRef(onRest);
    onRestRef.current = onRest;
    const openRef = useRef(false);
    const fadingRef = useRef(false);
    const genRef = useRef(0);
    const disposedRef = useRef(false);
    const moveXRef = useRef<gsap.QuickToFunc | null>(null);
    const moveYRef = useRef<gsap.QuickToFunc | null>(null);

    const place = useCallback((preview: HTMLElement, x: number, y: number, immediate: boolean) => {
      const targetX = x + OFFSET_X;
      const targetY = y + OFFSET_Y;
      const moveX = moveXRef.current;
      const moveY = moveYRef.current;

      if (immediate || prefersReducedMotion() || !moveX || !moveY) {
        gsap.set(preview, { x: targetX, y: targetY });
        if (moveX && moveY && !prefersReducedMotion()) {
          moveX(targetX, targetX);
          moveY(targetY, targetY);
        }
        return;
      }

      moveX(targetX);
      moveY(targetY);
    }, []);

    useLayoutEffect(() => {
      const preview = figureRef.current;
      if (!preview) return;

      disposedRef.current = false;
      const ctx = gsap.context(() => {
        const reduce = prefersReducedMotion();
        gsap.set(preview, {
          autoAlpha: 0,
          scale: reduce ? 1 : REST_SCALE,
          transformOrigin: "0% 0%",
        });
        if (!reduce) {
          moveXRef.current = gsap.quickTo(preview, "x", {
            duration: 0.45,
            ease: "power3.out",
          });
          moveYRef.current = gsap.quickTo(preview, "y", {
            duration: 0.45,
            ease: "power3.out",
          });
        }
      }, preview);

      return () => {
        const wasVisible = openRef.current || fadingRef.current;
        disposedRef.current = true;
        openRef.current = false;
        fadingRef.current = false;
        genRef.current += 1;
        gsap.killTweensOf(preview);
        ctx.revert();
        moveXRef.current = null;
        moveYRef.current = null;
        if (wasVisible) onRestRef.current?.();
      };
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        show(x, y) {
          const preview = figureRef.current;
          if (!preview || disposedRef.current) return;

          if (openRef.current) {
            place(preview, x, y, false);
            return;
          }

          openRef.current = true;
          fadingRef.current = false;
          genRef.current += 1;
          gsap.killTweensOf(preview, MOTION_PROPS);
          place(preview, x, y, true);

          if (prefersReducedMotion()) {
            gsap.set(preview, { autoAlpha: 1, scale: 1 });
            return;
          }

          gsap.fromTo(
            preview,
            { autoAlpha: 0, scale: START_SCALE },
            {
              autoAlpha: 1,
              scale: 1,
              duration: 0.42,
              ease: "power3.out",
              overwrite: "auto",
            },
          );
        },
        move(x, y) {
          const preview = figureRef.current;
          if (!preview || disposedRef.current) return;
          if (!openRef.current && !fadingRef.current) return;
          place(preview, x, y, false);
        },
        hide() {
          const preview = figureRef.current;
          if (!preview || disposedRef.current) return;
          if (!openRef.current) {
            if (!fadingRef.current) onRestRef.current?.();
            return;
          }

          openRef.current = false;
          const id = ++genRef.current;
          gsap.killTweensOf(preview, MOTION_PROPS);

          if (prefersReducedMotion()) {
            fadingRef.current = false;
            gsap.set(preview, { autoAlpha: 0, scale: 1 });
            onRestRef.current?.();
            return;
          }

          fadingRef.current = true;
          gsap.to(preview, {
            autoAlpha: 0,
            scale: START_SCALE,
            duration: 0.24,
            ease: "power2.in",
            overwrite: "auto",
            onComplete: () => {
              if (disposedRef.current || id !== genRef.current) return;
              fadingRef.current = false;
              gsap.set(preview, { scale: REST_SCALE });
              onRestRef.current?.();
            },
          });
        },
        dismiss() {
          const preview = figureRef.current;
          if (!preview || disposedRef.current) return;
          const wasVisible = openRef.current || fadingRef.current;
          openRef.current = false;
          fadingRef.current = false;
          genRef.current += 1;
          gsap.killTweensOf(preview, MOTION_PROPS);
          gsap.set(preview, {
            autoAlpha: 0,
            scale: prefersReducedMotion() ? 1 : REST_SCALE,
          });
          if (wasVisible) onRestRef.current?.();
        },
      }),
      [place],
    );

    return (
      <span className={styles.anchor} data-project-preview="" aria-hidden="true">
        <figure ref={figureRef} className={styles.preview} aria-hidden="true">
          <img src={src} alt={alt} width={250} height={150} loading="eager" decoding="async" draggable={false} />
        </figure>
      </span>
    );
  },
);

export default ProjectPreview;

type PreviewPoint = { x: number; y: number };

/**
 * Hover / focus controller for a group of always-mounted previews.
 * One image follows the pointer; entering another row dismisses the previous one.
 */
export function useProjectPreviewGroup() {
  const handlesRef = useRef(new Map<string, ProjectPreviewHandle>());
  const trackingIdRef = useRef<string | null>(null);
  const pointerRef = useRef<PreviewPoint | null>(null);
  const [previewingId, setPreviewingId] = useState<string | null>(null);

  const rest = useCallback((id: string) => {
    if (trackingIdRef.current === id) trackingIdRef.current = null;
    setPreviewingId((current) => (current === id ? null : current));
  }, []);

  const reveal = useCallback((id: string, x: number, y: number) => {
    pointerRef.current = { x, y };
    handlesRef.current.forEach((handle, key) => {
      if (key !== id) handle.dismiss();
    });
    trackingIdRef.current = id;
    setPreviewingId(id);
    handlesRef.current.get(id)?.show(x, y);
  }, []);

  const conceal = useCallback((id: string) => {
    if (trackingIdRef.current !== id) return;
    handlesRef.current.get(id)?.hide();
  }, []);

  useLayoutEffect(() => {
    const onPointerMove = (event: PointerEvent) => {
      pointerRef.current = { x: event.clientX, y: event.clientY };
      const id = trackingIdRef.current;
      if (!id) return;
      handlesRef.current.get(id)?.move(event.clientX, event.clientY);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  const bind = useCallback(
    (id: string) => ({
      ref: (handle: ProjectPreviewHandle | null) => {
        if (handle) handlesRef.current.set(id, handle);
        else handlesRef.current.delete(id);
      },
      previewing: previewingId === id,
      onRest: () => rest(id),
      onPointerEnter: (event: ReactPointerEvent<HTMLElement>) => {
        reveal(id, event.clientX, event.clientY);
      },
      onPointerLeave: (event: ReactPointerEvent<HTMLElement>) => {
        const next = event.relatedTarget;
        if (next instanceof Node && event.currentTarget.contains(next)) return;
        conceal(id);
      },
      onFocus: (event: FocusEvent<HTMLElement>) => {
        if (event.target !== event.currentTarget) return;
        const point = pointerRef.current;
        if (point) {
          reveal(id, point.x, point.y);
          return;
        }
        const rect = event.currentTarget.getBoundingClientRect();
        reveal(id, rect.right, rect.top + rect.height * 0.35);
      },
      onBlur: (event: FocusEvent<HTMLElement>) => {
        const next = event.relatedTarget;
        if (next instanceof Node && event.currentTarget.contains(next)) return;
        conceal(id);
      },
    }),
    [conceal, previewingId, rest, reveal],
  );

  return { bind };
}
