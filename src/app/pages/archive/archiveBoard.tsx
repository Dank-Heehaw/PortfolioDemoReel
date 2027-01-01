"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/** Runs the archive filter and lightbox after the server markup is in the page. */
export function ArchiveBoard({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;

    let unbind = () => {};
    let cancelled = false;

    import("./archiveMotion.js").then((archive) => {
      if (cancelled || !ref.current) return;
      archive.revealArchive(root);
      unbind = archive.bindArchivePage(root) || (() => {});
    });

    return () => {
      cancelled = true;
      unbind();
    };
  }, []);

  return (
    <div ref={ref} className="motion-root">
      {children}
    </div>
  );
}
