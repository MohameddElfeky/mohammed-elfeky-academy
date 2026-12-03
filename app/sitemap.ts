import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const routes = [
    "",
    "/about",
    "/stages",
    "/stages/primary",
    "/stages/middle",
    "/stages/secondary",
    "/subjects",
    "/courses",
    "/exams",
    "/library",
    "/subscriptions",
    "/contact",
    "/login",
    "/register",
    "/privacy",
    "/terms",
  ];
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));
}
