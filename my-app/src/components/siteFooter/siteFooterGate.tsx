"use client";

import { usePathname } from "next/navigation";
import { routeIdFromPath, shouldShowFooter } from "@/lib/navLinks";
import SiteFooter from "./siteFooter";

export default function SiteFooterGate() {
  const pathname = usePathname();
  if (pathname.startsWith("/studio")) return null;
  if (!shouldShowFooter(routeIdFromPath(pathname))) return null;
  return <SiteFooter />;
}
