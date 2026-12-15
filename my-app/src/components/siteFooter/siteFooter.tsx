import styles from "./siteFooter.module.scss";

const socialLinks = [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/sawaheedkhan/" },
    { label: "Instagram", href: "https://www.instagram.com/graveyardshiftdesigns/" },
    { label: "Behance", href: "https://www.behance.net/Dank_Heehaw" },
    { label: "Artstation", href: "https://www.artstation.com/dankheehaw" },
];

const email = "awk.sowdagar@outlook.com";

export default function SiteFooter() {
    return (
        <footer className={styles.siteFooter} id="footer">
            <section className={styles.footerMain}>
                <div className={`pageContainer ${styles.footerInner}`}>
                    <section className={styles.footerGrid}>
                        <address className={styles.location}>
                            NORTH YORK
                            <br />
                            ON, M3J 0E3
                            <br />
                            CANADA
                        </address>

                        <article className={styles.contactDetails}>
                            <nav className={styles.socialLinks} aria-label="Social media">
                                {socialLinks.map(({ label, href }) => (
                                    <a key={label} href={href} target="_blank" rel="noreferrer">
                                        {label}
                                    </a>
                                ))}
                            </nav>
                            <span className={styles.emailLabel}>Email
                                <a className={styles.emailAddress} href={`mailto:${email}`}>
                                    <br />
                                    {email}
                                </a>
                            </span>

                        </article>

                        <article className={styles.collaboration} aria-labelledby="footer-title">
                            <h2 id="footer-title">
                                Looking for more information
                                <br />
                                Let&apos;s Collaborate
                            </h2>
                            <p>Brand, motion, and digital work for teams who care about craft.</p>
                            <div className={styles.actions}>
                                <a className={styles.emailButton} href={`mailto:${email}`}>
                                    <span>Email Me</span>
                                    <i className="ri-arrow-right-line" aria-hidden="true" />
                                </a>
                                <a className={styles.resumeButton} href="/resume.pdf" download>
                                    Resume / CV
                                </a>
                            </div>
                        </article>
                    </section>

                    <div className={styles.legal}>
                        <span>©2026 GRAVEYARD SHIFT DESIGNS</span>
                        <span>BUILT BY WAHEED KHAN</span>
                    </div>
                </div>
            </section>

            <div className={styles.nextPage}>
                <div className={`pageContainer ${styles.nextPageTop}`}>
                    <div>
                        <p className={styles.scrollPrompt}>
                            KEEP SCROLLING
                            <br />
                            TO LEARN MORE
                        </p>
                        <p className={styles.pageLabel}>PAGE</p>
                    </div>
                    <a className={styles.nextPageLink} href="/work">
                        <span>NEXT PAGE</span>
                        <span className={styles.nextPageRule} aria-hidden="true" />
                        <i className="ri-arrow-right-line" aria-hidden="true" />
                    </a>
                </div>
                <div className={`pageContainer ${styles.nextPageMeta}`}>
                    <span>43.6532° N</span>
                    <span>079.3832° W</span>
                    <span>GRAVEYARD SHIFT DESIGN</span>
                </div>
            </div>
        </footer>
    );
}
