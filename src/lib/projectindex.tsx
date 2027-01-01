/**
 * Project index catalog.
 * Titles, types, years, and hover covers follow the work index on main.
 * `cover` is the image each project row mounts for the pointer reveal.
 */

const framerCover = (id: string) => `https://framerusercontent.com/images/${id}?width=1920`;

export type ProjectIndexItem = {
  slug: string;
  title: string;
  category: string;
  pageType?: "design" | "web";
  /** Up to three labels shown on a featured card. Falls back to `category`. */
  tags?: string[];
  year: string;
  featured?: boolean;
  cover?: string;
  coverAlt?: string;
  role?: string;
  designer?: string;
  contribution?: string;
  prototypeUrl?: string;
  software?: string[];
  summary?: string;
  body?: string;
  hero?: string;
  heroAlt?: string;
  devices?: Array<{
    _key: string;
    label?: string;
    src?: string;
    alt?: string;
    width?: number;
    height?: number;
  }>;
  video?: { src?: string; label?: string; poster?: string };
  shortVideo?: { src?: string; label?: string; poster?: string };
  gallery?: Array<{
    _key: string;
    src?: string;
    alt?: string;
    layout?: "half" | "full";
    width?: number;
    height?: number;
  }>;
  heroWidth?: number;
  heroHeight?: number;
  nextProject?: {
    title?: string;
    slug?: string;
    category?: string;
    pageType?: "design" | "web";
    year?: string;
    cover?: string;
  };
  sort?: number;
};

export function projectTags(project: ProjectIndexItem) {
  return (project.tags?.length ? project.tags : [project.category]).slice(0, 3);
}

/** Cover the project preview reads. Missing covers simply skip the reveal. */
export function projectPreviewImage(project: ProjectIndexItem) {
  if (!project.cover) return null;
  return {
    src: project.cover,
    alt: project.coverAlt || `${project.title} cover`,
  };
}

export const PROJECT_INDEX: ProjectIndexItem[] = [
  {
    slug: "photography",
    title: "TIFF 2026",
    category: "Motion Design",
    tags: ["Motion Design", "Film", "Campaign"],
    year: "2026",
    featured: true,
    cover: "/projects/photography/tiff-2026-cover.jpg",
    coverAlt: "TIFF 2026 cover",
  },
  {
    slug: "workday-applicant-framework",
    title: "Workday Applicant Framework",
    category: "UX Case Study",
    tags: ["UX Case Study", "Product", "Web"],
    year: "2026",
    featured: true,
    cover: framerCover("xtUjFK20jJrXzsoAv9w431lO6i4.png"),
    coverAlt: "Workday Applicant Framework cover",
  },
  {
    slug: "william-sonoma",
    title: "Williams Sonoma",
    category: "IMC Campaign",
    tags: ["IMC Campaign", "Brand", "Retail"],
    year: "2026",
    featured: true,
    cover: framerCover("O6pslVGJgCui3ltzPKHYiKB73Ww.png"),
    coverAlt: "Williams Sonoma cover",
  },
  {
    slug: "ford",
    title: "Ford Bronco",
    category: "IMC Campaign",
    tags: ["IMC Campaign", "Motion", "Automotive"],
    year: "2026",
    featured: true,
    cover: framerCover("akK5o7SjNVfwKqhpS5dxik9XWY.png"),
    coverAlt: "Ford Bronco cover",
  },
  {
    slug: "nature-cycle",
    title: "NaturCycle",
    category: "UX Case Study",
    tags: ["UX Case Study", "Brand", "Product"],
    year: "2026",
    featured: true,
    cover: framerCover("VMTyZkr1wKGQMgZCbOjZAHAS9Xk.png"),
    coverAlt: "NaturCycle cover",
  },
  {
    slug: "nectar",
    title: "Nectar Energy",
    category: "Brand Design",
    tags: ["Brand Design", "Identity", "Digital"],
    year: "2025",
    featured: true,
    cover: framerCover("h6FbHow5FBL7iSGlTY0aGqk53RY.png"),
    coverAlt: "Nectar Energy cover",
  },
  {
    slug: "icons",
    title: "Fin-Tastic Sharks",
    category: "Icon Design",
    year: "2025",
    cover: framerCover("s2b6h8I3afj2sNNaoNM122duuU.png"),
    coverAlt: "Fin-Tastic Sharks cover",
  },
  {
    slug: "hypedocs",
    title: "HypeDocs",
    category: "Brand Design",
    year: "2025",
    cover: framerCover("c5OyvpV0L9gfQkLa5SqRHNveA4.png"),
    coverAlt: "HypeDocs cover",
  },
  {
    slug: "web101",
    title: "Website 101 Podcast",
    category: "Motion Design",
    year: "2025",
    cover: framerCover("mGuVhuRxJLT9xd5803JyeGo2yI.png"),
    coverAlt: "Website 101 Podcast cover",
  },
  {
    slug: "seneca-spot",
    title: "Seneca Spot",
    category: "Mobile App Design",
    year: "2024",
    cover: framerCover("PrJuUj9KIboL4Px53lOgfIzlllM.png"),
    coverAlt: "Seneca Spot cover",
  },
  {
    slug: "yoasobi",
    title: "YOASOBI",
    category: "Magazine Design",
    year: "2024",
    cover: framerCover("aOq4bavcaINwXVReNrIv5vy5KI.png"),
    coverAlt: "YOASOBI cover",
  },
  {
    slug: "the-occult-shop",
    title: "The Occult Shop",
    category: "Photography",
    year: "2024",
    cover: framerCover("MfGgd4wo4IvTZlKnycVmKJiH3k0.png"),
    coverAlt: "The Occult Shop cover",
  },
  {
    slug: "winter-lodge",
    title: "Winter Lodge",
    category: "3D Design",
    year: "2023",
    cover: framerCover("5EieAi7E5VZvTCtE12Nu8rEh1RY.jpg"),
    coverAlt: "Winter Lodge cover",
  },
];

export function getProjectIndexItem(slug: string) {
  return PROJECT_INDEX.find((project) => project.slug === slug);
}

export function projectIndexPath(slug: string) {
  return `/pages/project/${slug}`;
}
