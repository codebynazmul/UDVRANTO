import type { MetadataRoute } from "next";

import { APPS, APPS_SITE_URL } from "@/data/apps";
import { SEED_JOB_POSITIONS } from "@/data/careers-seed";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const indexableAppEntries: MetadataRoute.Sitemap = APPS.filter(
    (app) => app.status === "live" || app.status === "coming-soon"
  ).map((app) => ({
    url: `${APPS_SITE_URL}/apps/${app.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: app.status === "live" ? 0.8 : 0.6,
  }));

  const careerRoleEntries: MetadataRoute.Sitemap = SEED_JOB_POSITIONS.filter(
    (role) => role.isPublished
  ).map((role) => ({
    url: `${APPS_SITE_URL}/careers/${role.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [
    {
      url: `${APPS_SITE_URL}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${APPS_SITE_URL}/apps`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${APPS_SITE_URL}/careers`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...indexableAppEntries,
    ...careerRoleEntries,
  ];
}
