"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import styles from "./hero.module.scss";

const HeroScene = dynamic(() => import("./heroScene"), { ssr: false });

const techMarks = [
  { label: "Next.js", mark: "N" },
  { label: "GSAP", mark: "G" },
  { label: "Three.js", mark: "3" },
  { label: "Sass", mark: "S" },
  { label: "Sanity", mark: "Sa" },
];

export default function Hero() {
  return (
    <section className={styles.hero} id="hero" aria-labelledby="hero-title">
      <div className={styles.canvas} aria-hidden="true">
        <HeroScene />
      </div>

      <div className={styles.copy}>
        <h1 className={styles.title} id="hero-title">
          Influencing 3D Motion Design
          <br />
          on the WEB to make amazing
          <br />
          brands stand out!
        </h1>
      </div>

      <div className={styles.bottomBar}>
        <div className={styles.madeUsing}>
          <p className={styles.madeLabel}>Made using</p>
          <ul className={styles.techList}>
            {techMarks.map((tech) => (
              <li key={tech.label}>
                <span className={styles.techMark} aria-hidden="true">
                  {tech.mark}
                </span>
                <span>{tech.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <a className={styles.scrollCue} href="#showreel">
          Scroll to explore
          <i className="ri-arrow-down-line" aria-hidden="true" />
        </a>

        <Link className={styles.portfolioLink} href="/pages/projects">
          Portfolio
          <i className="ri-arrow-right-up-line" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
