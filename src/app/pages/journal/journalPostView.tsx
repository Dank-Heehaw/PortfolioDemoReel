import type { ReactNode } from "react";
import { getJournalPosts, journalPostPath, type JournalPost } from "@/lib/journal";
import { PortableText, type PortableTextComponents } from "next-sanity";
import Link from "next/link";
import SlideLabelLink from "@/components/slideLabel/slideLabel";
import JournalLinkPreview from "./journalLinkPreview";

function Container({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={`container ${className}`.trim()}>{children}</div>;
}

const portableTextComponents: PortableTextComponents = {
  types: {
    image: ({ value }) => {
      const imageUrl =
        "imageUrl" in value && typeof value.imageUrl === "string" ? value.imageUrl : "";
      if (!imageUrl) return null;

      const alt = "alt" in value && typeof value.alt === "string" ? value.alt : "";
      return (
        <figure className="archive-article__figure">
          <img src={imageUrl} alt={alt} loading="lazy" />
        </figure>
      );
    },
  },
  marks: {
    link: ({ children, value }) => {
      const href = value?.href || "";
      const external = /^https?:\/\//i.test(href);
      return (
        <a
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {children}
        </a>
      );
    },
  },
};

function formatTopicLine(tags: string[] = []) {
  if (!tags.length) return "";
  return tags.join(" · ");
}

function splitArticleTitle(title = "") {
  const q = String(title).indexOf("?");
  if (q === -1) return { lead: title, rest: "" };
  return {
    lead: title.slice(0, q + 1).trim(),
    rest: title.slice(q + 1).trim(),
  };
}

function formatArticleHeadline(headline = "") {
  const text = String(headline).trim();
  if (!text) return "";
  return text.replace(/\s+(\S+\??)$/u, "\u00a0$1");
}

function glueWords(text = "") {
  return String(text).replace(/ /g, "\u00a0");
}

function formatDek(dek = "") {
  let text = String(dek).trim().replace(/\u00a0/g, " ");
  if (!text) return "";
  text = text.replace(/,\s*([^,]+)$/, (_, tail) => `,\u00a0${glueWords(tail.trim())}`);
  text = text.replace(/\b(the|a|an)\s+(\S+)/gi, "$1\u00a0$2");
  text = text.replace(/\s+(\S+[.?!]?)$/u, "\u00a0$1");
  return text;
}

function renderGallery(gallery: JournalPost["gallery"] = []) {
  if (!gallery.length) return null;

  const chunks = [];
  for (let i = 0; i < gallery.length; ) {
    const item = gallery[i];
    const next = gallery[i + 1];
    if (item.layout === "half" && next?.layout === "half") {
      chunks.push(
        <div className="archive-gallery__pair" data-reveal key={`${item.src}-${next.src}`}>
          <figure className="archive-gallery__figure">
            <img src={item.src} alt={item.alt || ""} loading="lazy" />
          </figure>
          <figure className="archive-gallery__figure">
            <img src={next.src} alt={next.alt || ""} loading="lazy" />
          </figure>
        </div>
      );
      i += 2;
      continue;
    }

    chunks.push(
      <figure
        className="archive-gallery__figure archive-gallery__figure--full"
        data-reveal
        key={item.src}
      >
        <img src={item.src} alt={item.alt || ""} loading="lazy" />
      </figure>
    );
    i += 1;
  }

  return <div className="archive-gallery">{chunks}</div>;
}

async function ArticleRelatedLinks({ post }: { post: JournalPost }) {
  const related = (await getJournalPosts())
    .filter((item) => item.slug !== post.slug)
    .slice(0, 3);

  return (
    <nav className="archive-article__links" aria-label="Continue reading" data-reveal>
      <p className="archive-article__links-label">Also in journal</p>
      <ul className="archive-article__links-list">
        {related.map((item) => {
          const href = journalPostPath(item);
          const dateText = item.dateLabel !== "—" ? item.dateLabel : "";
          const content = (
            <>
              <span className="archive-article__links-tag">{item.category}</span>
              <span className="archive-article__links-title">{item.title}</span>
              {dateText ? (
                <time
                  className="archive-article__links-date"
                  {...(item.dateISO ? { dateTime: item.dateISO } : {})}
                >
                  {dateText}
                </time>
              ) : null}
            </>
          );
          return (
            <li key={item.slug}>
              {item.externalUrl ? (
                <a
                  href={href}
                  className="archive-article__links-row"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-journal-preview-link
                  data-preview-image={item.cover}
                >
                  {content}
                </a>
              ) : (
                <Link
                  href={href}
                  className="archive-article__links-row"
                  data-journal-preview-link
                  data-preview-image={item.cover}
                >
                  {content}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export async function JournalPostView({ post }: { post: JournalPost }) {
  const gallery = Array.isArray(post.gallery) ? post.gallery : [];
  const dateText = post.dateLabel !== "—" ? post.dateLabel : "Draft";
  const topics = formatTopicLine(post.tags);
  const { lead, rest } = splitArticleTitle(post.title);

  return (
    <div className="site-page site-page--article">
      <Container className="container--article">
        <article className="archive-article archive-article--editorial">
          <div className="archive-article__toolbar" data-reveal>
            <SlideLabelLink
              className="archive-article__back-link"
              direction="left"
              href="/pages/journal"
              inline
              reserve
            >
              Journal
            </SlideLabelLink>
            <time {...(post.dateISO ? { dateTime: post.dateISO } : {})}>{dateText}</time>
          </div>

          <header className="archive-article__hero" data-reveal>
            <figure className="archive-article__hero-media">
              <img src={post.cover} alt="" width={1600} height={1000} />
            </figure>
            <div className="archive-article__hero-copy">
              <div className="archive-article__hero-meta">
                <p className="archive-article__eyebrow">
                  <Link href="/pages/journal">
                    Journal
                  </Link>
                  <span aria-hidden="true"> / </span>
                  {post.category}
                </p>
                {topics ? <p className="archive-article__topics">{topics}</p> : null}
              </div>
              <div className="archive-article__hero-headline">
                <h1 className="archive-article__title">{formatArticleHeadline(lead)}</h1>
                {rest ? (
                  <>
                    <span className="archive-article__title-rule" aria-hidden="true" />
                    <p className="archive-article__title-rest">{rest}</p>
                  </>
                ) : null}
                {post.summary ? (
                  <p className="archive-article__dek">
                    <span className="archive-article__asterisk" aria-hidden="true">
                      *
                    </span>
                    {formatDek(post.summary)}
                  </p>
                ) : null}
              </div>
            </div>
          </header>

          {post.portableBody?.length ? (
            <div className="archive-article__body archive-article__body--md">
              <PortableText value={post.portableBody} components={portableTextComponents} />
            </div>
          ) : post.html ? (
            <div
              className="archive-article__body archive-article__body--md"
              dangerouslySetInnerHTML={{ __html: post.html }}
            />
          ) : null}
          {renderGallery(gallery)}
          <ArticleRelatedLinks post={post} />
          <JournalLinkPreview />
        </article>
      </Container>
    </div>
  );
}
