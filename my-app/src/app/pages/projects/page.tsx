import type { Metadata } from "next";
import { Suspense } from "react";
import ProjectList from "@/components/projectElement/projectList";
import { getProjects } from "@/lib/projectData";
import { PROJECT_INDEX } from "@/lib/projectindex";
import styles from "./projects.module.scss";

export const metadata: Metadata = {
  title: "Projects — Waheed Khan",
  description: "Selected design, motion, and campaign work.",
};

export default function ProjectsPage() {
  return (
    <main className={styles.page}>
      <div className={`pageContainer ${styles.inner}`}>
        <header className={styles.header}>
          <h1 className={styles.title}>INDEX</h1>
        </header>
        <Suspense fallback={<ProjectList projects={PROJECT_INDEX} />}>
          <ProjectsContent />
        </Suspense>
      </div>
    </main>
  );
}

async function ProjectsContent() {
  const projects = await getProjects();
  return <ProjectList projects={projects} />;
}
