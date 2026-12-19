import type { Metadata } from "next";
import { Suspense } from "react";
import { getJournalPosts } from "@/lib/journal";
import { JournalView } from "./journalView";
import "./journal.module.scss";

// /pages/journal

export const metadata: Metadata = {
  title: "Journal",
};

export default function JournalPage() {
  return (
    <Suspense fallback={<JournalFallback />}>
      <JournalContent />
    </Suspense>
  );
}

function JournalFallback() {
  return (
    <div className="site-page site-page--archive">
      <h1 className="archive-section__title">Journal</h1>
    </div>
  );
}

async function JournalContent() {
  const posts = await getJournalPosts();
  return <JournalView posts={posts} />;
}
