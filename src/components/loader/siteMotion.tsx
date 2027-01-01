"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { normalizePath } from "@/lib/navLinks";
import {
  NAV_FOLLOW_EVENT,
  leaveSiteView,
  setRevealDelay,
  type NavFollowDetail,
} from "../navElement/navMotion";
import SiteLoader from "./siteLoader";
import { hideIntro, INTRO_STORAGE_KEY, runIntro } from "./stinger/stinger";

type IntroLifecycle = "idle" | "running" | "done";

let introLifecycle: IntroLifecycle = "idle";

function isPlainLeftClick(event: MouseEvent) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

/**
 * Plays the first-visit loader and the leave half of a route change.
 * Menu links are left to NavElement so the selection close can cover the swap.
 */
export default function SiteMotion({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const pathnameRef = useRef(pathname);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (pathname.startsWith("/studio")) {
      document.documentElement.classList.remove("intro-start");
      return;
    }

    const loader = root.querySelector<HTMLElement>(".loader");
    const page = root.querySelector<HTMLElement>("[data-site-page]");
    if (!loader || !page) return;

    const alreadyPlayed = window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "1";
    if (alreadyPlayed || introLifecycle === "done") {
      introLifecycle = "done";
      hideIntro(loader);
      return;
    }

    if (introLifecycle === "running") return;

    introLifecycle = "running";
    document.documentElement.classList.add("intro-start");
    const cancel = runIntro({
      loader,
      page,
      onDone: () => {
        introLifecycle = "done";
        try {
          window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
        } catch {
          // Session storage can throw in private mode; the intro still finishes.
        }
      },
    });

    return () => {
      if (introLifecycle !== "done") {
        cancel();
        introLifecycle = "idle";
      }
    };
  }, [pathname]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let pending = false;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || !isPlainLeftClick(event)) return;
      const target = event.target;
      if (!(target instanceof Element)) return;

      const link = target.closest("a");
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      if (link.closest(".nav-menu")) return;

      const href = link.getAttribute("href") || "";
      let nextUrl: URL;
      try {
        nextUrl = new URL(href, window.location.origin);
      } catch {
        return;
      }
      if (nextUrl.origin !== window.location.origin) return;

      const nextPath = normalizePath(nextUrl.pathname);
      const samePage =
        nextPath === normalizePath(window.location.pathname) &&
        nextUrl.search === window.location.search;
      if (samePage) return;
      if (!href.startsWith("/") && !href.startsWith(window.location.origin)) return;

      event.preventDefault();

      if (document.body.classList.contains("is-menu-open")) {
        const homeRow =
          nextPath === "/"
            ? root.querySelector<HTMLElement>('.nav-menu__row[href="/"]')
            : null;
        const detail: NavFollowDetail = { href: nextUrl.pathname + nextUrl.search, origin: homeRow };
        window.dispatchEvent(new CustomEvent(NAV_FOLLOW_EVENT, { detail }));
        return;
      }

      if (pending) return;
      pending = true;
      setRevealDelay(0);
      const view = root.querySelector<HTMLElement>("[data-site-view]");
      const go = () => {
        pending = false;
        if (normalizePath(pathnameRef.current) === nextPath) return;
        router.push(`${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`);
      };

      if (!view) {
        go();
        return;
      }

      leaveSiteView(view).then(go);
    };

    root.addEventListener("click", onClick, true);
    return () => root.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <div ref={rootRef}>
      {pathname.startsWith("/studio") ? null : <SiteLoader />}
      {children}
    </div>
  );
}
