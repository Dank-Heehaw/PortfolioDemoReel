"use client";

import { useEffect, useRef } from "react";
import styles from "./page.module.scss";

export default function Home() {
  const heroContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroContent = heroContentRef.current;
    const footer = document.getElementById("footer");

    if (!heroContent || !footer) {
      console.error("Hero blur requires the hero content and site footer.");
      return;
    }

    const updateBlur = () => {
      const progress = Math.min(
        1,
        Math.max(0, (window.innerHeight - footer.getBoundingClientRect().top) / window.innerHeight),
      );
      heroContent.style.setProperty("--hero-content-blur", `${progress * 12}px`);
    };

    updateBlur();
    window.addEventListener("scroll", updateBlur, { passive: true });
    window.addEventListener("resize", updateBlur);

    return () => {
      window.removeEventListener("scroll", updateBlur);
      window.removeEventListener("resize", updateBlur);
    };
  }, []);

  return (
    <main className={styles.hero}>
      <div ref={heroContentRef} className={`pageContainer ${styles.heroInner}`}>
        <p className={styles.eyebrow}>INDEPENDENT DESIGNER &amp; DIGITAL CREATIVE</p>
        <h1>
          Design that
          <br />
          moves people.
        </h1>
        <p className={styles.intro}>
          I create thoughtful visual identities, motion, and digital experiences.
        </p>
        <a className={styles.scrollCue} href="#footer">
          SCROLL TO EXPLORE
          <i className="ri-arrow-down-line" aria-hidden="true" />
        </a>
      </div>
    </main>
  );
}
