"use client";

import Link from "next/link";
import ProjectPreview, {
  useProjectPreviewGroup,
} from "@/components/projectElement/projectPreview";
import styles from "./project.module.scss";

type ProjectNextLinkProps = {
  slug: string;
  title: string;
  category?: string;
  year?: string;
  cover?: string;
};

export default function ProjectNextLink({
  slug,
  title,
  category,
  year,
  cover,
}: ProjectNextLinkProps) {
  const previews = useProjectPreviewGroup();
  const binding = previews.bind(slug);

  return (
    <Link
      href={`/pages/project/${slug}`}
      onPointerEnter={binding.onPointerEnter}
      onPointerLeave={binding.onPointerLeave}
      onFocus={binding.onFocus}
      onBlur={binding.onBlur}
    >
      <span className={styles.projectLinkLabel}>Next project</span>
      <span className={styles.projectLinkTitle}>{title}</span>
      <span className={styles.projectLinkMeta}>
        {category || "Project"}
        {year ? ` / ${year}` : ""}
      </span>
      {cover ? (
        <ProjectPreview
          ref={binding.ref}
          src={cover}
          alt={title}
          onRest={binding.onRest}
        />
      ) : null}
    </Link>
  );
}
