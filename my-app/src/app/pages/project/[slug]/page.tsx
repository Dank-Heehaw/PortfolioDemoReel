import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProjects, getProjectBySlug } from "@/lib/projectData";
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

  return (
    <main className={styles.page}>
      <div className={`pageContainer ${styles.inner}`}>
        <Link href="/pages/projects" className={styles.back}>
          <i className="ri-arrow-left-line" aria-hidden="true" />
          Projects
        </Link>
        <p className={styles.meta}>
          {project.category}
          <span aria-hidden="true"> / </span>
          <time dateTime={project.year}>{project.year}</time>
        </p>
        <h1 className={styles.title}>{project.title}</h1>
        {project.hero ? (
          <figure className={styles.hero}>
            <Image
              src={project.hero}
              alt={project.heroAlt || ""}
              fill
              sizes="(max-width: 768px) 100vw, 90vw"
              unoptimized
            />
          </figure>
        ) : null}
        {project.summary ? <p className={styles.summary}>{project.summary}</p> : null}
        {project.body ? <p className={styles.body}>{project.body}</p> : null}
        {project.contribution ? (
          <p className={styles.contribution}>{project.contribution}</p>
        ) : null}
      </div>
    </main>
  );
}
