import { Suspense } from "react";
import Hero from "@/components/hero/hero";
import Showreel from "@/components/showreel/showreel";
import FeaturedWork from "@/components/featuredWork/featuredWork";
import FooterOverlap from "@/components/siteFooter/footerOverlap";
import { getFeaturedProjects } from "@/lib/projectData";
import { PROJECT_INDEX } from "@/lib/projectindex";
import styles from "./page.module.scss";

const featuredFallback = PROJECT_INDEX.filter((project) => project.featured);

export default function Home() {
  return (
    <main className={styles.home}>
      <Hero />
      <Showreel />
      <Suspense fallback={<FeaturedWork projects={featuredFallback} />}>
        <FeaturedProjects />
      </Suspense>
      <FooterOverlap />
    </main>
  );
}

async function FeaturedProjects() {
  const projects = await getFeaturedProjects();
  return <FeaturedWork projects={projects} />;
}
