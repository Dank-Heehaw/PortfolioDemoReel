"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import {
  projectIndexPath,
  projectTags,
  type ProjectIndexItem,
} from "@/lib/projectindex";
import SlideLabelLink from "../slideLabel/slideLabel";
import styles from "./featuredWork.module.scss";

const revealedCards = new Set<string>();

function ArtworkLayers({ mark, number }: { mark: string; number: string }) {
  return (
    <>
      <span className={styles.artworkOrb} />
      <span className={styles.artworkMark}>{mark}</span>
      <span className={styles.artworkNumber}>{number}</span>
    </>
  );
}

function RevealText({ text, variant }: { text: string; variant: "title" | "label" }) {
  return (
    <span className={variant === "title" ? styles.titleShift : styles.revealText} aria-hidden="true">
      {Array.from(text).map((char, index) =>
        char === " " ? (
          <span className={styles.letterSpace} key={`${char}-${index}`} />
        ) : (
          <span className={styles.letter} key={`${char}-${index}`}>
            <span
              className={styles.letterCol}
              data-reveal-letter
              {...(variant === "title" ? { "data-title-letter": "" } : { "data-label-letter": "" })}
            >
              <span>{char}</span>
              <span>{char}</span>
              <span>{char}</span>
              <span>{char}</span>
            </span>
          </span>
        ),
      )}
    </span>
  );
}

export default function FeaturedWork({ projects }: { projects: ProjectIndexItem[] }) {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let onTick: (time?: number, deltaMs?: number) => void = () => {};
    const unbind: Array<() => void> = [];

    const rollEase = gsap.parseEase("power2.inOut");
    const motions: Array<{
      card: HTMLElement;
      tags: HTMLElement | null;
      tagText: string;
      titles: HTMLElement[];
      tagTime: number;
      titleTime: number;
      tagSettled: boolean;
      titleSettled: boolean;
    }> = [];

    const hideCardText = (motion: (typeof motions)[number]) => {
      motion.tagTime = 0;
      motion.titleTime = 0;
      motion.tagSettled = false;
      motion.titleSettled = false;
      if (motion.tags) motion.tags.textContent = "";
      motion.titles.forEach((letter) => {
        letter.style.transform = "translate3d(0,-500%,0)";
      });
    };

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-project-card]", section);
      cards.forEach((card) => {
      const cardId = card.getAttribute("data-project-card") ?? "";
      const alreadyRevealed = revealedCards.has(cardId);
      const tags = card.querySelector<HTMLElement>("[data-card-tags]");
      const titles = gsap.utils.toArray<HTMLElement>("[data-title-letter]", card);
      const motion = {
          card,
          tags,
          tagText: tags?.getAttribute("data-card-tags") ?? "",
          titles,
          tagTime: 0,
          titleTime: 0,
          tagSettled: false,
          titleSettled: false,
        };
        motions.push(motion);
        if (alreadyRevealed) {
          if (tags) tags.textContent = motion.tagText;
          motion.tagSettled = true;
          motion.titleSettled = true;
          motion.titles.forEach((letter) => {
            letter.style.transform = "translate3d(0,0%,0)";
          });
        } else {
          hideCardText(motion);
        }
      });

      onTick = (_time?: number, deltaMs = 16) => {
        const dt = Math.min(0.05, deltaMs / 1000);
        const view = window.innerHeight;
        motions.forEach((motion) => {
          const rect = motion.card.getBoundingClientRect();
          const inView = rect.top < view && rect.bottom > 0;
          if (!inView) {
            return;
          }

          motion.tagTime += dt;
          motion.titleTime += dt * 0.72;

          if (motion.tags && motion.tagText && !motion.tagSettled) {
            const text = motion.tagText;
            const cursor = Math.floor(40 * motion.tagTime);
            const shown = Math.min(text.length, cursor);
            const settled = cursor - 5;
            if (settled >= text.length) {
              motion.tags.textContent = text;
              motion.tagSettled = true;
            } else {
              let next = text.slice(0, Math.max(settled, 0));
              for (let index = next.length; index < shown; index += 1) {
                next += String.fromCharCode(33 + ((Math.random() * 93) | 0));
              }
              motion.tags.textContent = next;
            }
          }

          if (motion.titleSettled) return;
          if (motion.titleTime > 1.2) {
            motion.titles.forEach((letter) => {
              letter.style.transform = "translate3d(0,0%,0)";
            });
            motion.titleSettled = true;
            const cardId = motion.card.getAttribute("data-project-card");
            if (cardId) revealedCards.add(cardId);
            return;
          }

          const last = Math.max(motion.titles.length - 1, 1);
          motion.titles.forEach((letter, index) => {
            const angle = gsap.utils.mapRange(0, last, Math.PI / 2, Math.PI * 1.5, index);
            const progress = gsap.utils.clamp(0, 1, motion.titleTime - Math.cos(angle) / 20);
            const travel = gsap.utils.interpolate(500, 0, rollEase(progress));
            letter.style.transform = `translate3d(0, ${(-travel).toFixed(2)}%, 0)`;
          });
        });
      };
      gsap.ticker.add(onTick);
    }, section);

    return () => {
      unbind.forEach((remove) => remove());
      gsap.ticker.remove(onTick);
      ctx.revert();
    };
  }, []);

  return (
    <section
      className={styles.featured}
      id="featured-work"
      aria-labelledby="featured-work-title"
      ref={sectionRef}
    >
      <div className={`pageContainer ${styles.content}`}>
        <header className={styles.header}>
          <h2 className={styles.title} id="featured-work-title">
            Featured Work
          </h2>
          <p className={styles.summary}>
            Curated selection of projects  from Motion, 3D and Web made for some amazing brands.
          </p>
        </header>

        <div className={styles.projectGrid}>
          {projects.map((project, index) => {
            const artworkClass =
              project.slug === "photography"
                ? styles.artworkTiff
                : project.slug === "william-sonoma"
                  ? styles.artworkSonoma
                  : project.slug === "ford"
                    ? styles.artworkBronco
                    : project.slug === "workday-applicant-framework"
                      ? styles.artworkWorkday
                      : project.slug === "nature-cycle"
                        ? styles.artworkNature
                        : styles.artworkNectar;
            const artworkMark =
              project.slug === "photography"
                ? "TIFF"
                : project.slug === "william-sonoma"
                  ? "WILLIAMS SONOMA"
                  : project.slug === "ford"
                    ? "BRONCO"
                    : project.slug === "workday-applicant-framework"
                      ? "workday"
                      : project.slug === "nature-cycle"
                        ? "NATURECYCLE"
                        : "NECTAR";

            return (
              <article className={styles.card} data-project-card={project.slug} key={project.slug}>
                <a
                  className={styles.cardLink}
                  href={projectIndexPath(project.slug)}
                  aria-label={`View ${project.title} project`}
                >
                  <div className={styles.artwork} data-card-media>
                    <div
                      className={`${styles.artworkFace} ${project.cover ? "" : artworkClass}`}
                      style={
                        project.cover
                          ? {
                              backgroundImage: `url("${project.cover}")`,
                              backgroundPosition: "center",
                              backgroundSize: "cover",
                            }
                          : undefined
                      }
                      aria-hidden="true"
                    >
                      {project.cover ? null : (
                        <ArtworkLayers mark={artworkMark} number={String(index + 1).padStart(2, "0")} />
                      )}
                    </div>
                  </div>
                  <div className={styles.cardFooter}>
                    <p className={styles.projectTags}>
                      <span className={styles.srOnly}>{projectTags(project).join(" â€¢ ")}</span>
                      <span aria-hidden="true" data-card-tags={projectTags(project).join(" â€¢ ")}>
                        {projectTags(project).join(" â€¢ ")}
                      </span>
                    </p>
                    <div className={styles.cardTitleRow}>
                      <span className={styles.projectArrow} aria-hidden="true">
                        <i className="ri-arrow-right-line" data-title-arrow />
                      </span>
                      <h3 className={styles.projectTitle}>
                        <span className={styles.srOnly}>{project.title}</span>
                        <RevealText text={project.title} variant="title" />
                      </h3>
                    </div>
                  </div>
                </a>
              </article>
            );
          })}
        </div>

        <div className={styles.footer}>
          <SlideLabelLink className={styles.allWorkLink} href="/pages/projects" reserve>
            See all projects
          </SlideLabelLink>
        </div>
      </div>
    </section>
  );
}

