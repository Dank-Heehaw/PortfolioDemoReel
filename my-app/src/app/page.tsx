import { Suspense } from "react";
import FeaturedWork from "@/components/featuredWork/featuredWork";
import { evenFeaturedList, getFeaturedProjects } from "@/lib/projectData";
import { PROJECT_INDEX } from "@/lib/projectindex";
import styles from "./page.module.scss";

const featuredFallback = evenFeaturedList(
  PROJECT_INDEX.filter((project) => project.featured),
);

export default function Home() {
  return (
    <main>
      <section className={styles.hero}>
        <div className={`pageContainer ${styles.heroContent}`}>
          <p className={styles.eyebrow}>PORTFOLIO / 2026</p>
          <h1 className={styles.heroTitle}>
            Waheed Khan
            <br />
            <span className={styles.heroSubtitle}>Portfolio</span>
          </h1>
          <a className={styles.scrollCue} href="#featured-work">
            <span>SCROLL TO EXPLORE</span>
            <i className="ri-arrow-down-line" aria-hidden="true" />
          </a>
        </div>
      </section>
      <Suspense fallback={<FeaturedWork projects={featuredFallback} />}>
        <FeaturedProjects />
      </Suspense>
    </main>
  );
}

async function FeaturedProjects() {
  const projects = await getFeaturedProjects();
  return <FeaturedWork projects={projects} />;
}
