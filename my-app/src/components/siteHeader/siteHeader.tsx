"use client";

import Link from "next/link";
import { useState } from "react";
import NavElement from "../navElement/navElement";
import styles from "./siteHeader.module.scss";

export default function SiteHeader() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [muted, setMuted] = useState(false);

    return (
        <>
            <span className="site-nav__backdrop" data-nav-backdrop aria-hidden="true" />
            <header className={`${styles.siteHeader} pageContainer`}>
                <Link href="/" className={styles.logo} aria-label="Home">
                    <span className={styles.logoDefault} aria-hidden="true" />
                    <span className={styles.logoHover} aria-hidden="true" />
                </Link>
                <nav className={styles.nav} aria-label="Site">
                    <ul>
                        <li>
                            <button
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
                                <i
                                    className={`ri-volume-${muted ? "mute" : "up"}-line`}
                                    aria-hidden="true"
                                />
                            </button>
                        </li>
                        <li>
                            <a href="#footer" className={styles.navLink}>
                                <span
                                    className={`ri-arrow-right-line ${styles.connectArrow}`}
                                    aria-hidden="true"
                                />
                                <span className={styles.connectLabel}>
                                    Let&apos;s Connect
                                </span>
                                <span className={styles.connectDot} aria-hidden="true" />
                            </a>
                        </li>
                        <li>
                            <button
                                className={styles.navButton}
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
                        </li>
                    </ul>
                </nav>
            </header>
            <NavElement open={menuOpen} onClose={() => setMenuOpen(false)} />
        </>
    );
}