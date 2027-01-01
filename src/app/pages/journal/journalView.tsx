import Link from "next/link";
import type { ReactNode } from "react";
import ExternalSiteTip from "./ExternalSiteTip";
import { journalPostPath, type JournalPost } from "@/lib/journal";

function Container({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={`container ${className}`.trim()}>{children}</div>;
}

function formatTopicLine(tags: string[] = []) {
  if (!tags.length) return "";
  return tags.join(" · ");
}

function padIndex(index: number) {
  return String(index + 1).padStart(2, "0");
}

function JournalRow({ post, index }: { post: JournalPost; index: number }) {
  const href = journalPostPath(post);
  const external = Boolean(post.externalUrl);
  const topics = formatTopicLine(post.tags);

  const body = (
    <>
      {external ? (
        <span className="archive-card__external-tip" id={`ext-${post.slug}`} role="tooltip">
          External site
        </span>
      ) : null}
      <span className="archive-card__copy">
        <span className="archive-card__title-line">
          <span className="archive-card__index" aria-hidden="true">
            {padIndex(index)}
          </span>
          <h2 className="archive-card__title">{post.title}</h2>
        </span>
        <p className="archive-card__meta">
          <span className="archive-card__tag">{post.category}</span>
          {topics ? <span className="archive-card__topics">{topics}</span> : null}
          <time
            className="archive-card__date"
            {...(post.dateISO ? { dateTime: post.dateISO } : {})}
          >
            {post.dateLabel}
          </time>
        </p>
        {post.summary ? <p className="archive-card__summary">{post.summary}</p> : null}
      </span>
      {post.cover ? (
        <span className="archive-card__media">
          <img src={post.cover} alt="" loading="lazy" width={112} height={76} />
        </span>
      ) : (
        <span className="archive-card__media archive-card__media--empty" aria-hidden="true" />
      )}
    </>
  );

  return (
    <li className={`archive-card${external ? " archive-card--external" : ""}`}>
      {external ? (
        <a
          className="archive-card__link"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-describedby={`ext-${post.slug}`}
        >
          {body}
        </a>
      ) : (
        <Link className="archive-card__link" href={href}>
          {body}
        </Link>
      )}
    </li>
  );
}

export function JournalView({ posts }: { posts: JournalPost[] }) {
  return (
    <div className="site-page site-page--archive">
      <ExternalSiteTip />
      <Container>
        <section className="archive-section">
          <header className="archive-section__head" data-reveal>
            <h1 className="archive-section__title">Journal</h1>
          </header>
          <ol className="archive-grid" data-reveal-stagger>
            {posts.map((post, index) => (
              <JournalRow key={post.slug} post={post} index={index} />
            ))}
          </ol>
        </section>
      </Container>
    </div>
  );
}
