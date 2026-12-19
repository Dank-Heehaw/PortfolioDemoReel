"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./showreel.module.scss";

const REEL_ID = "Ixg0IMhHfHA";
const REEL_EMBED = `https://www.youtube-nocookie.com/embed/${REEL_ID}?enablejsapi=1&autoplay=1&mute=1&loop=1&playlist=${REEL_ID}&controls=0&modestbranding=1&playsinline=1&rel=0`;

type YouTubePlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  destroy: () => void;
};

type YouTubeNamespace = {
  Player: new (
    element: HTMLIFrameElement,
    options: {
      events?: {
        onReady?: (event: { target: YouTubePlayer }) => void;
      };
    },
  ) => YouTubePlayer;
};

declare global {
  interface Window {
    YT?: YouTubeNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

function loadYouTubeApi() {
  return new Promise<YouTubeNamespace>((resolve) => {
    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }

    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (window.YT) resolve(window.YT);
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.body.appendChild(script);
    }
  });
}

export default function Showreel() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    let cancelled = false;
    iframe.src = `${REEL_EMBED}&origin=${encodeURIComponent(window.location.origin)}`;
    loadYouTubeApi().then((YT) => {
      if (cancelled || !iframeRef.current) return;
      playerRef.current = new YT.Player(iframeRef.current, {
        events: {
          onReady: (event) => {
            event.target.mute();
            event.target.playVideo();
          },
        },
      });
    });

    return () => {
      cancelled = true;
      playerRef.current?.destroy();
      playerRef.current = null;
    };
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

  const togglePlayback = () => {
    const player = playerRef.current;
    if (!player) return;
    if (playing) {
      player.pauseVideo();
      setPlaying(false);
    } else {
      player.playVideo();
      setPlaying(true);
    }
  };

  const toggleMute = () => {
    const player = playerRef.current;
    if (!player) return;
    if (muted) {
      player.unMute();
      setMuted(false);
    } else {
      player.mute();
      setMuted(true);
    }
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
          <iframe
            ref={iframeRef}
            className={styles.video}
            src={REEL_EMBED}
            title="Portfolio showreel"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />

          <div className={styles.controls}>
            <button type="button" onClick={togglePlayback} aria-pressed={playing}>
              {playing ? "Pause" : "Play"}
            </button>
            <button type="button" onClick={toggleMute} aria-pressed={!muted}>
              {muted ? "Unmute" : "Mute"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
