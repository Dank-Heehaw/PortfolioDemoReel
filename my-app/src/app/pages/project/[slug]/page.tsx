import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProjects, getProjectBySlug } from "@/lib/projectData";
import { DesignProjectPage, WebProjectPage } from "./projectViews";
import styles from "./project.module.scss";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project" };

  return {
    title: `${project.title} — Waheed Khan`,
    description: project.summary || `${project.category}, ${project.year}`,
  };
}

export default function ProjectPage({ params }: ProjectPageProps) {
  return (
    <Suspense fallback={<ProjectFallback />}>
      <ProjectContent params={params} />
    </Suspense>
  );
}

function ProjectFallback() {
  return (
    <main className={styles.page}>
      <div className={`pageContainer ${styles.inner}`}>
        <p className={styles.meta}>Project</p>
      </div>
    </main>
  );
}

async function ProjectContent({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  return project.pageType === "web" ? (
    <WebProjectPage project={project} />
  ) : (
    <DesignProjectPage project={project} />
  );
}
