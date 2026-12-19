"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./showreel.module.scss";

const REEL_SRC = "/assets/reel.mp4";

export default function Showreel() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const [hasVideo, setHasVideo] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onError = () => setHasVideo(false);
    video.addEventListener("error", onError);
    video.load();
    return () => video.removeEventListener("error", onError);
  }, []);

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
          start: "top 72%",
          end: "+=140%",
          scrub: 0.65,
          pin: stage,
          anticipatePin: 1,
        },
      });

      expand.fromTo(
        frame,
        {
          width: "min(58vw, 34rem)",
          height: "min(34vw, 19.2rem)",
          borderRadius: 18,
        },
        {
          width: () => `calc(100vw - 2 * max(5vw, 40px))`,
          height: () => `calc(100svh - 2 * clamp(30px, 4vw, 50px))`,
          borderRadius: 18,
          ease: "none",
        },
      );
    }, section);

    return () => ctx.revert();
  }, []);

  const togglePlayback = async () => {
    const video = videoRef.current;
    if (!video || !hasVideo) return;
    if (video.paused) {
      await video.play();
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video || !hasVideo) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  return (
    <section className={styles.reel} id="showreel" aria-labelledby="showreel-title" ref={sectionRef}>
      <div className={styles.copy} ref={copyRef}>
        <p className={styles.kicker}>Showreel</p>
        <h2 className={styles.title} id="showreel-title">
          {"A film of motion, 3D, and brand work.".split(" ").map((word) => (
            <span className={styles.wordMask} key={word}>
              <span data-reel-word>{word}</span>
            </span>
          ))}
        </h2>
        <p className={styles.lead}>
          Scroll and the reel opens until it fills the page, with a margin of white and rounded corners.
        </p>
      </div>

      <div className={styles.stage} ref={stageRef}>
        <div className={styles.frame} ref={frameRef}>
          {hasVideo ? (
            <video
              ref={videoRef}
              className={styles.video}
              src={REEL_SRC}
              muted={muted}
              autoPlay
              loop
              playsInline
              preload="metadata"
              aria-label="Portfolio showreel"
            />
          ) : (
            <div className={styles.fallback} role="img" aria-label="Showreel placeholder">
              <span>Reel</span>
              <small>Add /assets/reel.mp4</small>
            </div>
          )}

          <div className={styles.controls}>
            <button type="button" onClick={togglePlayback} aria-pressed={playing}>
              {playing ? "Pause" : "Play"}
            </button>
            <button type="button" onClick={toggleMute} aria-pressed={!muted} disabled={!hasVideo}>
              {muted ? "Unmute" : "Mute"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
