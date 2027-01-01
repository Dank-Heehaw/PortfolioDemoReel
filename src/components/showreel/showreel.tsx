"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./showreel.module.scss";

const REEL_ID = "Ixg0IMhHfHA";
const REEL_EMBED = `https://www.youtube-nocookie.com/embed/${REEL_ID}?controls=1&modestbranding=1&playsinline=1&rel=0`;

function reelFrameSize(frame: HTMLDivElement, expanded: boolean) {
  const stage = frame.parentElement;
  if (!stage) {
    return {
      width: Math.min(window.innerWidth * 0.58, 544),
      height: Math.min(window.innerWidth * 0.34, 307),
      borderRadius: 18,
    };
  }

  const layout = stage.parentElement;
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const narrow = width <= 700;

  if (!expanded) {
    return {
      width: narrow ? Math.min(width * 0.82, 352) : Math.min(width * 0.58, 544),
      height: narrow ? Math.min(width * 0.52, 224) : Math.min(width * 0.34, 307),
      borderRadius: narrow ? 14 : 18,
    };
  }

  return {
    width: layout?.clientWidth || width,
    height: Math.min(height, window.innerHeight * 0.86),
    borderRadius: 18,
  };
}

export default function Showreel() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const frame = frameRef.current;
    const copy = copyRef.current;
    if (!section || !stage || !frame || !copy) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.registerPlugin(ScrollTrigger);

    const words = copy.querySelectorAll<HTMLElement>("[data-reel-word]");
    if (reducedMotion) {
      gsap.set(words, { yPercent: 0, autoAlpha: 1 });
      frame.classList.add(styles.frameExpanded);
      return;
    }

    gsap.set(words, { yPercent: 110, autoAlpha: 0 });

    const ctx = gsap.context(() => {
      gsap.to(words, {
        yPercent: 0,
        autoAlpha: 1,
        duration: 0.9,
        stagger: 0.06,
        ease: "power3.out",
        scrollTrigger: {
          trigger: copy,
          start: "top 88%",
          once: true,
        },
      });

      const expand = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: "+=70%",
          scrub: 0.65,
          invalidateOnRefresh: true,
        },
      });

      expand.fromTo(
        frame,
        {
          width: () => reelFrameSize(frame, false).width,
          height: () => reelFrameSize(frame, false).height,
          borderRadius: () => reelFrameSize(frame, false).borderRadius,
        },
        {
          width: () => reelFrameSize(frame, true).width,
          height: () => reelFrameSize(frame, true).height,
          borderRadius: 18,
          ease: "none",
        },
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section className={styles.reel} id="showreel" aria-labelledby="showreel-title" ref={sectionRef}>
      <div className={styles.layout}>
        <div className={styles.copy} ref={copyRef}>
          <h2 className={styles.title} id="showreel-title">
            {"Turning simple ideas into interactive digital experiences.".split(" ").map((word, index) => (
              <span className={styles.wordMask} key={`${word}-${index}`}>
                <span data-reel-word>{word}</span>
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
              ref={iframeRef}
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
