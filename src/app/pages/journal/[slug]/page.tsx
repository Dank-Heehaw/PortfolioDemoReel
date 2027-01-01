import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getJournalPost, getOnSiteJournalPosts } from "@/lib/journal";
import { JournalPostView } from "../journalPostView";
import "../journal.module.scss";

// /pages/journal/[slug] — only on-site posts. External articles stay as outbound links.

type JournalPostPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getOnSiteJournalPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: JournalPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getJournalPost(slug);
  if (!post || post.externalUrl) return { title: "Journal" };
  return { title: post.title, description: post.summary };
}

export default function JournalPostPage({ params }: JournalPostPageProps) {
  return (
    <Suspense fallback={<JournalPostFallback />}>
      <JournalPostContent params={params} />
    </Suspense>
  );
}

function JournalPostFallback() {
  return (
    <div className="site-page site-page--article">
      <p className="archive-article__eyebrow">Journal</p>
    </div>
  );
}

async function JournalPostContent({ params }: JournalPostPageProps) {
  const { slug } = await params;
  const post = await getJournalPost(slug);
  if (!post || post.externalUrl) notFound();

  return <JournalPostView post={post} />;
}
