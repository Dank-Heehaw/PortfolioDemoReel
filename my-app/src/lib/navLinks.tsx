//  * Site nav links — edit this array to change labels, paths, or icons.

export type NavLink = {
  id: string;
  path: string;
  label: string;
  align: "left" | "right";
  meta: string;
  /** Remix Icon class, e.g. "ri-map-pin-line" */
  icon: string;
};

export const NAV_LINKS: NavLink[] = [
  {
    id: "home",
    path: "/",
    label: "Home",
    align: "right",
    meta: "Toronto, ON",
    icon: "ri-map-pin-line",
  },
  {
    id: "work",
    path: "/pages/projects",
    label: "Work",
    align: "right",
    meta: "Featured projects",
    icon: "ri-briefcase-line",
  },
  {
    id: "about",
    path: "/about",
    label: "About me",
    align: "left",
    meta: "Behind the orbit",
    icon: "ri-planet-line",
  },
  {
    id: "archive",
    path: "/pages/archive",
    label: "Archive",
    align: "left",
    meta: "Past work",
    icon: "ri-archive-line",
  },
  {
    id: "journal",
    path: "/pages/journal",
    label: "Journal",
    align: "left",
    meta: "Notes & process",
    icon: "ri-quill-pen-line",
  },
  {
    id: "contact",
    path: "/contact",
    label: "Contact",
    align: "left",
    meta: "Let's talk",
    icon: "ri-chat-1-line",
  },
];

/** Turn "/work/ford/" into a clean path we can switch on. */
export function normalizePath(pathname = "/") {
  const path = pathname.replace(/\/+$/, "");
  return path === "" ? "/" : path;
}

/**
 * Map the current URL to a short id used by the menu, footer, and nav theme.
 */
export function routeIdFromPath(pathname = "/") {
  const path = normalizePath(pathname);
  if (path === "/") return "home";
  if (path === "/pages/projects" || path === "/pages/workIndex" || path === "/work") return "work";
  if (path.startsWith("/pages/project/") || path.startsWith("/work/")) return "project";
  if (path === "/about") return "about";
  if (path === "/pages/archive" || path === "/archive") return "archive";
  if (path === "/pages/journal" || path === "/journal") return "journal";
  if (path.startsWith("/pages/journal/") || path.startsWith("/journal/")) return "journal-post";
  if (path === "/contact") return "contact";
  return "not-found";
}

/** Journal index + a journal article should both highlight "Journal" in the menu. */
export function isJournalSection(routeId = "") {
  return routeId === "journal" || routeId === "journal-post";
}

/** Work index + a case study should both highlight "Work" in the menu. */
export function isWorkSection(routeId = "") {
  return routeId === "work" || routeId === "project";
}

export function menuCurrentFor(routeId = "") {
  if (isJournalSection(routeId)) return "journal";
  if (isWorkSection(routeId)) return "work";
  return routeId;
}

/** Footer stays off the full-bleed pages (home, contact, archive, about). */
export function shouldShowFooter(routeId = "") {
  return (
    routeId !== "home" &&
    routeId !== "contact" &&
    routeId !== "archive" &&
    routeId !== "about"
  );
}
