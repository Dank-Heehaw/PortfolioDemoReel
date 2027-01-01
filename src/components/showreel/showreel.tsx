"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./showreel.module.scss";

const REEL_ID = "Ixg0IMhHfHA";
const REEL_EMBED = `https://www.youtube-nocookie.com/embed/${REEL_ID}?controls=1&modestbranding=1&playsinline=1&rel=0`;

function reelFrameSize(
  frame: HTMLDivElement,
  expanded: boolean,
  layoutOverride?: HTMLElement | null,
) {
  const stage = frame.parentElement;
  if (!stage) {
    return {
      width: Math.min(window.innerWidth * 0.58, 544),
      height: Math.min(window.innerWidth * 0.34, 307),
      borderRadius: 18,
    };
  }

  const layout = layoutOverride || stage.parentElement;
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
    width: Math.min(layout?.clientWidth || width, 672),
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
    const layout = stage.parentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.registerPlugin(ScrollTrigger);

    const initialSize = reelFrameSize(frame, false, layout);
    const expandedSize = reelFrameSize(frame, true, layout);
    const sectionTop = section.offsetTop;
    let frameUpdateFrame = 0;
    let frameUpdateTimeout = 0;
    let frameUpdateInterval = 0;
    const updateFrameSize = () => {
      frameUpdateFrame = 0;
      const progress = Math.min(
        1,
        Math.max(0, (window.scrollY - sectionTop) / window.innerHeight),
      );
      const expandProgress = Math.min(1, progress / 0.55);
      const width = initialSize.width + (expandedSize.width - initialSize.width) * expandProgress;
      const height =
        initialSize.height + (expandedSize.height - initialSize.height) * expandProgress;
      frame.style.width = `${width}px`;
      frame.style.height = `${height}px`;
      frame.style.borderRadius = `${initialSize.borderRadius + (expandedSize.borderRadius - initialSize.borderRadius) * expandProgress}px`;
    };
    const queueFrameUpdate = () => {
      if (frameUpdateFrame) cancelAnimationFrame(frameUpdateFrame);
      frameUpdateFrame = requestAnimationFrame(updateFrameSize);
      window.clearTimeout(frameUpdateTimeout);
      frameUpdateTimeout = window.setTimeout(updateFrameSize, 50);
    };
    window.addEventListener("scroll", queueFrameUpdate, { passive: true });
    window.addEventListener("resize", queueFrameUpdate);
    frameUpdateInterval = window.setInterval(updateFrameSize, 16);
    updateFrameSize();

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
          end: "+=100%",
          scrub: 0.65,
          pin: stage,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      ScrollTrigger.create({
        trigger: stage,
        start: "top top",
        end: "+=100%",
        onUpdate: (trigger) => {
          if (trigger.progress < 0.68) return;
          const expanded = reelFrameSize(frame, true, layout);
          gsap.set(frame, {
            width: expanded.width,
            height: expanded.height,
            borderRadius: expanded.borderRadius,
          });
        },
      });

      expand.fromTo(
        frame,
        {
          width: () => reelFrameSize(frame, false, layout).width,
          height: () => reelFrameSize(frame, false, layout).height,
          borderRadius: () => reelFrameSize(frame, false, layout).borderRadius,
        },
        {
          width: () => reelFrameSize(frame, true, layout).width,
          height: () => reelFrameSize(frame, true, layout).height,
          borderRadius: 18,
          duration: 0.7,
          ease: "none",
        },
      );
    }, section);

    return () => {
      window.removeEventListener("scroll", queueFrameUpdate);
      window.removeEventListener("resize", queueFrameUpdate);
      if (frameUpdateFrame) cancelAnimationFrame(frameUpdateFrame);
      window.clearTimeout(frameUpdateTimeout);
      window.clearInterval(frameUpdateInterval);
      ctx.revert();
    };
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
