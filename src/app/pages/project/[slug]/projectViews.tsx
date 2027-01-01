import Image from "next/image";
import Link from "next/link";
import type { ProjectIndexItem } from "@/lib/projectindex";
import SlideLabelLink from "@/components/slideLabel/slideLabel";
import styles from "./project.module.scss";

type ProjectViewProps = {
  project: ProjectIndexItem;
};

type ProjectGalleryImage = NonNullable<ProjectIndexItem["gallery"]>[number];

function ProjectHeader({ project }: ProjectViewProps) {
  return (
    <>
      <div className={styles.topLine}>
        <SlideLabelLink
          href="/pages/projects"
          direction="left"
          className={styles.back}
          inline
          reserve
        >
          Projects
        </SlideLabelLink>
        <p className={styles.meta}>
          <span>{project.category || "Project"}</span>
          <span aria-hidden="true">/</span>
          <time dateTime={project.year}>{project.year}</time>
        </p>
      </div>
      <div className={styles.heading}>
        <h1 className={styles.title}>{project.title}</h1>
        {project.tags?.length ? (
          <ul className={styles.tags} aria-label="Project tags">
            {project.tags.slice(0, 3).map((tag, index) => (
              <li key={`${tag}-${index}`}>{tag}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </>
  );
}

function ProjectHero({
  project,
  webPreview = false,
}: ProjectViewProps & { webPreview?: boolean }) {
  if (!project.hero) return null;

  return (
    <figure className={styles.hero}>
      {webPreview ? (
        <div className={styles.browserBar} aria-hidden="true">
          <span />
          <span />
          <span />
          <span className={styles.browserAddress}>Project preview</span>
        </div>
      ) : null}
      <Image
        src={project.hero}
        alt={project.heroAlt || `${project.title} project preview`}
        width={project.heroWidth || 1600}
        height={project.heroHeight || 900}
        sizes="(max-width: 768px) 100vw, 90vw"
        unoptimized
      />
    </figure>
  );
}

function ProjectDetails({ project }: ProjectViewProps) {
  if (!project.role && !project.contribution && !project.software?.length) return null;

  return (
    <dl className={styles.details}>
      {project.role ? (
        <div>
          <dt>Role</dt>
          <dd>{project.role}</dd>
        </div>
      ) : null}
      {project.contribution ? (
        <div>
          <dt>Contributions</dt>
          <dd>{project.contribution}</dd>
        </div>
      ) : null}
      {project.software?.length ? (
        <div>
          <dt>Tools</dt>
          <dd>{project.software.join(" · ")}</dd>
        </div>
      ) : null}
    </dl>
  );
}

function ProjectOverview({ project }: ProjectViewProps) {
  return (
    <>
      {project.summary ? <p className={styles.summary}>{project.summary}</p> : null}
      {project.body ? <p className={styles.body}>{project.body}</p> : null}
      <ProjectDetails project={project} />
    </>
  );
}

function ProjectGallery({ project }: ProjectViewProps) {
  const galleryImages =
    project.gallery?.filter(
      (image): image is ProjectGalleryImage & {src: string} => Boolean(image.src),
    ) ?? [];
  const deviceImages =
    project.devices?.filter(
      (image): image is NonNullable<ProjectIndexItem["devices"]>[number] & {src: string} =>
        Boolean(image.src),
    ).map((image) => ({
      ...image,
      alt: image.alt || image.label,
      layout: "half" as const,
    })) ?? [];
  const images = [...galleryImages, ...deviceImages].slice(0, 15);
  if (!images.length) return null;

  return (
    <section className={styles.mediaSection} aria-label="Project images">
      <h2 className={styles.sectionTitle}>Selected work</h2>
      <div className={styles.gallery}>
        {images.map((image) => (
          <figure
            className={`${styles.galleryItem} ${
              image.layout === "half" ? styles.galleryItemHalf : styles.galleryItemFull
            }`}
            key={image._key}
          >
            <Image
              src={image.src}
              alt={image.alt || ""}
              width={image.width || 1600}
              height={image.height || 900}
              sizes={image.layout === "half" ? "(max-width: 768px) 100vw, 45vw" : "90vw"}
              unoptimized
            />
          </figure>
        ))}
      </div>
    </section>
  );
}

function getVideoSource(source: string) {
  let url: URL;
  try {
    url = new URL(source);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const host = url.hostname.toLowerCase();
  if (host === "youtu.be") {
    const videoId = url.pathname.slice(1);
    return videoId && /^[\w-]+$/.test(videoId)
      ? {url: url.href, embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`}
      : {url: url.href};
  }
  if (host === "youtube.com" || host.endsWith(".youtube.com")) {
    const videoId =
      url.searchParams.get("v") ??
      url.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/)?.[1];
    return videoId
      ? {url: url.href, embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`}
      : {url: url.href};
  }
  if (host === "vimeo.com" || host.endsWith(".vimeo.com")) {
    const videoId = url.pathname.split("/").filter(Boolean).at(-1);
    return videoId && /^\d+$/.test(videoId)
      ? {url: url.href, embedUrl: `https://player.vimeo.com/video/${videoId}`}
      : {url: url.href};
  }
  return {url: url.href};
}

function ProjectVideos({ project }: ProjectViewProps) {
  const videos = [project.video, project.shortVideo].filter(
    (video): video is NonNullable<typeof video> => Boolean(video?.src),
  );
  if (!videos.length) return null;

  return (
    <section className={styles.mediaSection} aria-label="Project videos">
      <h2 className={styles.sectionTitle}>In motion</h2>
      <div className={styles.videoGrid}>
        {videos.map((video, index) => {
          const source = video.src ? getVideoSource(video.src) : null;
          const title = video.label || `${project.title} video ${index + 1}`;

          return (
            <figure className={styles.videoItem} key={`${video.src}-${index}`}>
              {source?.embedUrl ? (
                <iframe
                  src={source.embedUrl}
                  title={title}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : source ? (
                <video
                  src={source.url}
                  poster={video.poster}
                  controls
                  preload="metadata"
                  aria-label={title}
                />
              ) : null}
              {video.label ? <figcaption>{video.label}</figcaption> : null}
            </figure>
          );
        })}
      </div>
    </section>
  );
}

function ProjectLinks({ project }: ProjectViewProps) {
  if (!project.prototypeUrl && !project.nextProject?.slug) return null;

  return (
    <nav className={styles.projectLinks} aria-label="Project links">
      {project.prototypeUrl ? (
        <a href={project.prototypeUrl} target="_blank" rel="noreferrer">
          <span className={styles.projectLinkLabel}>Prototype</span>
          <span className={styles.projectLinkTitle}>View Figma prototype</span>
        </a>
      ) : null}
      {project.nextProject?.slug ? (
        <Link
          href={`/pages/project/${project.nextProject.slug}`}
          data-project-preview-link
          data-preview-image={project.nextProject.cover}
        >
          <span className={styles.projectLinkLabel}>Next project</span>
          <span className={styles.projectLinkTitle} data-project-link-title>
            {project.nextProject.title || project.nextProject.slug}
          </span>
          <span className={styles.projectLinkMeta}>
            {project.nextProject.category || "Project"}
            {project.nextProject.year ? ` / ${project.nextProject.year}` : ""}
          </span>
          {project.nextProject.cover ? (
            <span className={styles.projectLinkPreview} aria-hidden="true">
              <img
                src={project.nextProject.cover}
                alt=""
                width={250}
                height={150}
                loading="eager"
              />
            </span>
          ) : null}
        </Link>
      ) : null}
    </nav>
  );
}

function ProjectMedia({ project }: ProjectViewProps) {
  return (
    <>
      <ProjectGallery project={project} />
      <ProjectVideos project={project} />
      <ProjectLinks project={project} />
    </>
  );
}

export function DesignProjectPage({ project }: ProjectViewProps) {
  return (
    <main className={`${styles.page} ${styles.designPage}`}>
      <div className={`pageContainer ${styles.inner}`}>
        <ProjectHeader project={project} />
        <ProjectHero project={project} />
        <ProjectOverview project={project} />
        <ProjectMedia project={project} />
      </div>
    </main>
  );
}

export function WebProjectPage({ project }: ProjectViewProps) {
  return (
    <main className={`${styles.page} ${styles.webPage}`}>
      <div className={`pageContainer ${styles.inner}`}>
        <ProjectHeader project={project} />
        <ProjectHero project={project} webPreview />
        <div className={styles.webOverview}>
          <div className={styles.webLead}>
            {project.summary ? <p className={styles.summary}>{project.summary}</p> : null}
            {project.role ? <p className={styles.webRole}>{project.role}</p> : null}
          </div>
          <div className={styles.webDescription}>
            {project.body ? <p className={styles.body}>{project.body}</p> : null}
            {project.contribution || project.software?.length ? (
              <ProjectDetails project={{...project, role: undefined}} />
            ) : null}
          </div>
        </div>
        <ProjectMedia project={project} />
      </div>
    </main>
  );
}
