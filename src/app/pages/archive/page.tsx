import type { Metadata } from "next";
import { Suspense } from "react";
import { getArchivePosts } from "@/lib/archive";
import { ArchiveBoard } from "./archiveBoard";
import { ArchiveView } from "./archiveView";
import "./archive.module.scss";

// /pages/archive — one page. Clicking a sample opens a lightbox, not a new URL.

export const metadata: Metadata = {
  title: "Archive",
};

export default function ArchivePage() {
  return (
    <Suspense fallback={<ArchiveFallback />}>
      <ArchiveContent />
    </Suspense>
  );
}

function ArchiveFallback() {
  return (
    <div className="site-page site-page--past">
      <h1 className="archive-board__title">Archive</h1>
    </div>
  );
}

async function ArchiveContent() {
  const items = await getArchivePosts();

  return (
    <ArchiveBoard>
      <ArchiveView items={items} />
    </ArchiveBoard>
  );
}
