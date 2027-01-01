import "server-only";

import { cache } from "react";
import type { ProjectIndexItem } from "@/lib/projectindex";
import { PROJECT_INDEX } from "@/lib/projectindex";
import {
  FEATURED_PROJECTS_QUERY,
  PROJECTS_QUERY,
  PROJECT_BY_SLUG_QUERY,
} from "@/sanity/queries/projects";

type SanityProject = Partial<ProjectIndexItem> & {
  slug?: string;
  year?: string | number;
};

function normalizeProject(raw: SanityProject, fallback?: ProjectIndexItem): ProjectIndexItem | null {
  const slug = typeof raw.slug === "string" ? raw.slug.trim() : fallback?.slug;
  if (!slug) return null;
  const category = raw.category?.trim() || fallback?.category || "Other";

  return {
    ...fallback,
    ...raw,
    slug,
    title: raw.title?.trim() || fallback?.title || slug,
    category,
    pageType:
      raw.pageType ??
      fallback?.pageType ??
      (category.toLowerCase().includes("web") ? "web" : "design"),
    tags: raw.tags ?? fallback?.tags,
    year: raw.year ? String(raw.year) : fallback?.year || "",
    featured: raw.featured ?? fallback?.featured ?? false,
    cover: raw.cover || fallback?.cover,
    coverAlt: raw.coverAlt || fallback?.coverAlt,
  };
}

async function fetchSanityProjects() {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.NEXT_PUBLIC_SANITY_DATASET) {
    return [] as SanityProject[];
  }

  const { client } = await import("@/sanity/lib/client");
  return client.fetch<SanityProject[]>(PROJECTS_QUERY);
}

export const getProjects = cache(async function getProjects() {
  const sanityProjects = await fetchSanityProjects();
  if (!sanityProjects.length) return PROJECT_INDEX;

  const localProjects = new Map(PROJECT_INDEX.map((project) => [project.slug, project]));
  const normalizedProjects = sanityProjects
    .map((project) => normalizeProject(project, localProjects.get(project.slug || "")))
    .filter((project): project is ProjectIndexItem => Boolean(project));
  const returnedSlugs = new Set(normalizedProjects.map((project) => project.slug));

  return [
    ...normalizedProjects,
    ...PROJECT_INDEX.filter((project) => !returnedSlugs.has(project.slug)),
  ];
});

const FEATURED_MAX = 10;

export function evenFeaturedList<T>(projects: T[]) {
  const capped = projects.slice(0, FEATURED_MAX);
  return capped.slice(0, capped.length - (capped.length % 2));
}

function localFeaturedProjects() {
  return evenFeaturedList(PROJECT_INDEX.filter((project) => project.featured));
}

export const getFeaturedProjects = cache(async function getFeaturedProjects() {
  const localFeatured = localFeaturedProjects();

  if (process.env.NEXT_PUBLIC_SANITY_PROJECT_ID && process.env.NEXT_PUBLIC_SANITY_DATASET) {
    try {
      const { client } = await import("@/sanity/lib/client");
      const result = await client.fetch<{ projects?: SanityProject[] | null } | null>(
        FEATURED_PROJECTS_QUERY,
      );
      const sanityProjects = (result?.projects ?? []).filter((project) => project?.slug);

      if (sanityProjects.length) {
        const localProjects = new Map(PROJECT_INDEX.map((project) => [project.slug, project]));
        const featured = sanityProjects
          .map((project) => normalizeProject(project, localProjects.get(project.slug || "")))
          .filter((project): project is ProjectIndexItem => Boolean(project));
        if (featured.length) return featured;
      }
    } catch {
      // Published reads need no token. Fall back when Sanity is unreachable.
    }
  }

  return localFeatured;
});

export const getProjectBySlug = cache(async function getProjectBySlug(slug: string) {
  const localProject = PROJECT_INDEX.find((project) => project.slug === slug);
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.NEXT_PUBLIC_SANITY_DATASET) {
    return localProject ? normalizeProject(localProject) : null;
  }

  const { client } = await import("@/sanity/lib/client");
  const sanityProject = await client.fetch<SanityProject | null>(
    PROJECT_BY_SLUG_QUERY,
    { slug },
  );
  if (sanityProject) return normalizeProject(sanityProject, localProject);
  return localProject ? normalizeProject(localProject) : null;
});
