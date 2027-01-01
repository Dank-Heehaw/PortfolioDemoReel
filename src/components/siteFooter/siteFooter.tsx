"use client";

import styles from "./siteFooter.module.scss";
import FooterTextReveal from "./footerTextReveal";
import { usePathname } from "next/navigation";
import { NAV_LINKS, normalizePath } from "@/lib/navLinks";

const socialLinks = [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/sawaheedkhan/" },
    { label: "Instagram", href: "https://www.instagram.com/graveyardshiftdesigns/" },
    { label: "Behance", href: "https://www.behance.net/Dank_Heehaw" },
    { label: "Artstation", href: "https://www.artstation.com/dankheehaw" },
];

const email = "awk.sowdagar@outlook.com";

export default function SiteFooter() {
    const pathname = usePathname();
    const currentPath = normalizePath(pathname);
    const nextLink = NAV_LINKS.find((link) => link.path === currentPath);
    const nextPage = nextLink
        ? NAV_LINKS[(NAV_LINKS.indexOf(nextLink) + 1) % NAV_LINKS.length]
        : NAV_LINKS[1];

    return (
        <footer className={styles.siteFooter} id="footer">
            <FooterTextReveal />
            <section className={styles.footerMain}>
                <div className={`pageContainer ${styles.footerInner}`}>
                    <section className={styles.footerGrid}>
                        <address className={styles.location} data-footer-reveal>
                            NORTH YORK
                            <br />
                            ON, M3J 0E3
                            <br />
                            CANADA
                        </address>

                        <nav className={styles.socialLinks} aria-label="Social media">
                            {socialLinks.map(({ label, href }) => (
                                <a key={label} href={href} target="_blank" rel="noreferrer" data-footer-reveal>
                                    {label}
                                </a>
                            ))}
                        </nav>

                        <div className={styles.emailLabel} data-footer-reveal>
                            Email
                            <a className={styles.emailAddress} href={`mailto:${email}`}>
                                <br />
                                {email}
                            </a>
                        </div>

                        <article className={styles.collaboration} aria-labelledby="footer-title">
                            <h2 id="footer-title" data-footer-reveal>
                                Looking for more information
                                <br />
                                Let&apos;s Collaborate
                            </h2>
                            <p data-footer-reveal>Brand, motion, and digital work for teams who care about craft.</p>
                        </article>

                        <div className={styles.actions}>
                            <a className={styles.emailButton} href={`mailto:${email}`} data-footer-reveal>
                                <span className={styles.emailButtonLabel}>Email Me</span>
                                <i
                                    className={`ri-arrow-right-line ${styles.emailButtonArrow}`}
                                    aria-hidden="true"
                                />
                            </a>
                            <a className={styles.resumeButton} href="/resume.pdf" download data-footer-reveal>
                                Resume / CV
                            </a>
                        </div>
                    </section>

                    <div className={styles.legal}>
                        <span data-footer-reveal="wipe">©2026 GRAVEYARD SHIFT DESIGNS</span>
                        <span data-footer-reveal="wipe">BUILT BY WAHEED KHAN</span>
                    </div>
                </div>
            </section>

            <section className={styles.nextPage}>
                <div className={`pageContainer ${styles.nextPageTop}`}>
                    <div>
                        <p className={styles.scrollPrompt}>
                            CONTINUE EXPLORING
                            <br />
                            THE PORTFOLIO
                        </p>
                        <p className={styles.pageLabel}>{nextPage.label}</p>
                    </div>
                    <a className={styles.nextPageLink} href={nextPage.path}>
                        <span>{nextPage.label}</span>
                        <span className={styles.nextPageRule} aria-hidden="true" />
                        <i className="ri-arrow-right-line" aria-hidden="true" />
                    </a>
                </div>
                <div className={`pageContainer ${styles.nextPageMeta}`}>
                    <span>43.6532° N</span>
                    <span>079.3832° W</span>
                    <span>GRAVEYARD SHIFT DESIGN</span>
                </div>
            </section>
        </footer>
    );
}
