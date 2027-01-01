"use client";

import { useEffect, useRef } from "react";
import styles from "./showreel.module.scss";

const REEL_ID = "Ixg0IMhHfHA";
const REEL_EMBED = `https://www.youtube-nocookie.com/embed/${REEL_ID}?controls=1&modestbranding=1&playsinline=1&rel=0`;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export default function Showreel() {
  const sectionRef = useRef<HTMLElement>(null);
  const layoutRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const layout = layoutRef.current;
    const stage = stageRef.current;
    const frame = frameRef.current;
    if (!section || !layout || !stage || !frame) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const initialSize = () => ({
      width: Math.min(Math.max(stage.clientWidth * 0.58, 280), 544),
      height: Math.min(Math.max(stage.clientWidth * 0.58, 280), 544) * (9 / 16),
    });
    const expandedSize = () => ({
      width: layout.clientWidth,
      height: Math.min(window.innerHeight * 0.86, 704),
    });
    const sectionTop = section.offsetTop;
    const distance = Math.max(window.innerHeight, 1);

    const update = () => {
      const progress = clamp((window.scrollY - sectionTop) / distance, 0, 1);
      const eased = reducedMotion ? 1 : clamp(progress / 0.62, 0, 1);
      const initial = initialSize();
      const expanded = expandedSize();
      frame.style.width = `${initial.width + (expanded.width - initial.width) * eased}px`;
      frame.style.height = `${initial.height + (expanded.height - initial.height) * eased}px`;
    };

    let frameRequest = 0;
    const queueUpdate = () => {
      cancelAnimationFrame(frameRequest);
      frameRequest = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", queueUpdate, { passive: true });
    window.addEventListener("resize", queueUpdate);

    return () => {
      cancelAnimationFrame(frameRequest);
      window.removeEventListener("scroll", queueUpdate);
      window.removeEventListener("resize", queueUpdate);
    };
  }, []);

  return (
    <section className={styles.reel} id="showreel" aria-labelledby="showreel-title" ref={sectionRef}>
      <div className={styles.layout} ref={layoutRef}>
        <div className={styles.copy}>
          <h2 className={styles.title} id="showreel-title">
            {"Turning simple ideas into interactive digital experiences.".split(" ").map((word, index) => (
              <span className={styles.wordMask} key={`${word}-${index}`}>
                {word}
              </span>
            ))}
          </h2>
          <p className={styles.lead}>
            I don’t just make good-looking websites. I combine motion design, user experience, and a sprinkle of 3D to create immersive brand experiences and campaigns that capture attention, encourage interaction, and drive conversion.
          </p>
        </div>

        <div className={styles.stage} ref={stageRef}>
          <div className={styles.frame} ref={frameRef}>
            <iframe
              className={styles.video}
              src={REEL_EMBED}
              title="Portfolio showreel"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}
