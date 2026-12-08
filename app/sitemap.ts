import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/env";

const SITEMAP_PRIORITY = {
  home: 1,
  signup: 0.8,
  login: 0.6,
} as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const lastModified = new Date();

  return [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: SITEMAP_PRIORITY.home,
    },
    {
      url: `${siteUrl}/signup`,
      lastModified,
      changeFrequency: "monthly",
      priority: SITEMAP_PRIORITY.signup,
    },
    {
      url: `${siteUrl}/login`,
      lastModified,
      changeFrequency: "monthly",
      priority: SITEMAP_PRIORITY.login,
    },
  ];
}
