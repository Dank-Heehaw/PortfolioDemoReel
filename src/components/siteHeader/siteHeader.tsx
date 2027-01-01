"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import NavElement from "../navElement/navElement";
import SlideLabelLink from "../slideLabel/slideLabel";
import styles from "./siteHeader.module.scss";

type SwipeSide = "left" | "right" | "top" | "bottom";

/**
 * Which edge the pointer entered through.
 * Offset from the button center picks the nearest edge. On a corner, a
 * movement vector wins: the cursor is traveling into the button, so the
 * entry side is behind that vector.
 */
function entrySide(event: PointerEvent, button: HTMLElement): SwipeSide {
    const rect = button.getBoundingClientRect();
    const offsetX = event.clientX - rect.left - rect.width / 2;
    const offsetY = event.clientY - rect.top - rect.height / 2;
    const nx = rect.width ? offsetX / (rect.width / 2) : 0;
    const ny = rect.height ? offsetY / (rect.height / 2) : 0;

    const absMoveX = Math.abs(event.movementX);
    const absMoveY = Math.abs(event.movementY);
    const onCorner =
        Math.abs(Math.abs(nx) - Math.abs(ny)) < 0.18 &&
        absMoveX + absMoveY >= 2 &&
        Math.max(absMoveX, absMoveY) > Math.min(absMoveX, absMoveY);

    if (onCorner) {
        if (absMoveX > absMoveY) return event.movementX > 0 ? "left" : "right";
        return event.movementY > 0 ? "top" : "bottom";
    }

    if (Math.abs(nx) >= Math.abs(ny)) return nx <= 0 ? "left" : "right";
    return ny <= 0 ? "top" : "bottom";
}

/** Park the circular highlight just outside the entry edge. */
function sweepFrom(side: SwipeSide, button: HTMLElement) {
    const travel = button.offsetWidth * 1.2 + 4;
    if (side === "left") return { x: -travel, y: 0 };
    if (side === "right") return { x: travel, y: 0 };
    if (side === "top") return { x: 0, y: -travel };
    return { x: 0, y: travel };
}

export default function SiteHeader() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [muted, setMuted] = useState(false);
    const muteButtonRef = useRef<HTMLButtonElement>(null);
    const highlightRef = useRef<HTMLSpanElement>(null);

    useLayoutEffect(() => {
        const button = muteButtonRef.current;
        const highlight = highlightRef.current;
        if (!button || !highlight) return;

        let disposed = false;
        let sweep: gsap.core.Tween | null = null;
        let side: SwipeSide = "left";
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const ctx = gsap.context(() => {
            gsap.set(highlight, {
                xPercent: -50,
                yPercent: -50,
                ...sweepFrom("top", button),
            });
        }, button);

        const sweepIn = (entry: SwipeSide) => {
            side = entry;
            const from = sweepFrom(entry, button);
            ctx.add(() => {
                if (disposed) return;
                sweep?.kill();
                gsap.killTweensOf(highlight);
                gsap.set(highlight, { xPercent: -50, yPercent: -50, ...from });
                sweep = gsap.to(highlight, {
                    x: 0,
                    y: 0,
                    duration: 0.48,
                    ease: "power2.out",
                    overwrite: "auto",
                });
            });
        };

        const sweepOut = () => {
            const to = sweepFrom(side, button);
            ctx.add(() => {
                if (disposed) return;
                sweep?.kill();
                gsap.killTweensOf(highlight);
                sweep = gsap.to(highlight, {
                    x: to.x,
                    y: to.y,
                    xPercent: -50,
                    yPercent: -50,
                    duration: 0.4,
                    ease: "power2.in",
                    overwrite: "auto",
                });
            });
        };

        const onEnter = (event: PointerEvent) => {
            if (disposed || reducedMotion.matches) return;
            sweepIn(entrySide(event, button));
        };

        const onLeave = () => {
            if (disposed || reducedMotion.matches) return;
            sweepOut();
        };

        const controller = new AbortController();
        button.addEventListener("pointerenter", onEnter, { signal: controller.signal });
        button.addEventListener("pointerleave", onLeave, { signal: controller.signal });

        return () => {
            disposed = true;
            controller.abort();
            sweep = null;
            ctx.revert();
        };
    }, []);

    return (
        <>
            <span className="site-nav__backdrop" data-nav-backdrop aria-hidden="true" />
            {/* Outside the header so the outline blends with the page, not the header group. */}
            <Link href="/" className={styles.logo} aria-label="Home" />
            <span className={styles.logoHover} aria-hidden="true" />
            <header className={`${styles.siteHeader} pageContainer`}>
                <nav className={styles.nav} aria-label="Site">
                    <ul>
                        <li>
                            <button
                                ref={muteButtonRef}
                                className={`${styles.navButton} ${styles.muteButton}`}
                                id="mute-button"
                                type="button"
                                aria-label={muted ? "Unmute audio" : "Mute audio"}
                                aria-pressed={muted}
                                onClick={() => {
                                    const nextMuted = !muted;
                                    document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((media) => {
                                        media.muted = nextMuted;
                                    });
                                    setMuted(nextMuted);
                                }}
                            >
                                <span
                                    ref={highlightRef}
                                    className={styles.muteHighlight}
                                    aria-hidden="true"
                                />
                                <i
                                    className={`ri-volume-${muted ? "mute" : "up"}-line`}
                                    aria-hidden="true"
                                />
                            </button>
                        </li>
                        <li>
                            <SlideLabelLink href="/#footer" native className={styles.navLink}>
                                Let&apos;s Connect
                            </SlideLabelLink>
                        </li>
                    </ul>
                </nav>
            </header>
            {/* Outside the header stacking context so difference blending sees the page. */}
            <button
                className={`${styles.navButton} ${styles.menuButton}`}
                type="button"
                data-menu-toggle
                aria-expanded={menuOpen}
                aria-controls="site-menu"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                onClick={() => setMenuOpen((open) => !open)}
            >
                <span className={styles.menuLabelViewport} aria-hidden="true">
                    <span className={`${styles.menuLabelTrack} ${menuOpen ? styles.menuLabelOpen : ""}`}>
                        <span>Menu</span>
                        <span>Close</span>
                    </span>
                </span>
            </button>
            <NavElement open={menuOpen} onClose={() => setMenuOpen(false)} />
        </>
    );
}
