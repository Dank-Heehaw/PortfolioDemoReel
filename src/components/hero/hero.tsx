"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import styles from "./hero.module.scss";

const HeroScene = dynamic(() => import("./heroScene"), { ssr: false });

function MadeUsingMarks() {
  const technologies = [
    { name: "Next.js", icon: "nextdotjs" },
    { name: "React", icon: "react" },
    { name: "TypeScript", icon: "typescript" },
    { name: "GSAP", icon: "greensock" },
    { name: "Babylon.js", icon: "babylondotjs" },
    { name: "Sanity", icon: "sanity" },
    { name: "Sass", icon: "sass" },
  ];

  return (
    <ul className={styles.marks} aria-label="Technology stack">
      {technologies.map(({ name, icon }) => (
        <li key={icon}>
          <Image
            src={`/assets/tech-logos/${icon}.svg`}
            alt={name}
            width={20}
            height={20}
            className={styles.mark}
          />
        </li>
      ))}
    </ul>
  );
}

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.scene}>
        <HeroScene />
      </div>

      <h1 className={styles.title}>
        Influencing 3D Motion Design
        <br />
        on the WEB to make amazing
        <br />
        brands stand out!
      </h1>

      <div className={`${styles.bar} pageContainer`}>
        <div className={styles.madeUsing}>
          <p>Made using</p>
          <MadeUsingMarks />
        </div>

        <a className={styles.scrollCue} href="#showreel">
          <span aria-hidden="true">+</span>
          <span>Scroll to explore</span>
          <span aria-hidden="true">+</span>
        </a>

        <Link className={styles.portfolio} href="/pages/projects">
          Portfolio
        </Link>
      </div>
    </section>
  );
}
