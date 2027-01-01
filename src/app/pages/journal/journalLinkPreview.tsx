"use client";

import { useEffect, useRef, useState } from "react";
import ProjectPreview, {
  type ProjectPreviewHandle,
} from "@/components/projectElement/projectPreview";

type PreviewState = {
  src: string;
  alt: string;
};

export default function JournalLinkPreview() {
  const previewRef = useRef<ProjectPreviewHandle>(null);
  const pendingPositionRef = useRef<{ x: number; y: number } | null>(null);
  const [preview, setPreview] = useState<PreviewState | null>(null);

  useEffect(() => {
    if (!preview || !pendingPositionRef.current) return;
    const { x, y } = pendingPositionRef.current;
    const frame = requestAnimationFrame(() => previewRef.current?.show(x, y));
    return () => cancelAnimationFrame(frame);
  }, [preview]);

  useEffect(() => {
    const links = Array.from(
      document.querySelectorAll<HTMLElement>("[data-journal-preview-link]"),
    );
    const reveal = (link: HTMLElement, x: number, y: number) => {
      const src = link.dataset.previewImage;
      if (!src) return;
      const title = link.querySelector(".archive-article__links-title")?.textContent || "Journal post";
      pendingPositionRef.current = { x, y };
      setPreview({ src, alt: title });
    };

    const handlers = links.map((link) => {
      const onPointerEnter = (event: PointerEvent) => reveal(link, event.clientX, event.clientY);
      const onPointerMove = (event: PointerEvent) => {
        previewRef.current?.move(event.clientX, event.clientY);
      };
      const onPointerLeave = () => previewRef.current?.hide();
      const onFocus = () => {
        const rect = link.getBoundingClientRect();
        reveal(link, rect.left + rect.width * 0.72, rect.top + rect.height * 0.5);
      };
      const onBlur = () => previewRef.current?.hide();

      link.addEventListener("pointerenter", onPointerEnter);
      link.addEventListener("pointermove", onPointerMove);
      link.addEventListener("pointerleave", onPointerLeave);
      link.addEventListener("focus", onFocus);
      link.addEventListener("blur", onBlur);

      return () => {
        link.removeEventListener("pointerenter", onPointerEnter);
        link.removeEventListener("pointermove", onPointerMove);
        link.removeEventListener("pointerleave", onPointerLeave);
        link.removeEventListener("focus", onFocus);
        link.removeEventListener("blur", onBlur);
      };
    });

    return () => handlers.forEach((remove) => remove());
  }, []);

  if (!preview) return null;

  return (
    <ProjectPreview
      ref={previewRef}
      src={preview.src}
      alt={preview.alt}
    />
  );
}
