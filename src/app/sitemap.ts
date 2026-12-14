import type { MetadataRoute } from "next";

import { APPS, APPS_SITE_URL } from "@/data/apps";
import { getPublicCareersPayload } from "@/lib/recruitment-store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const indexableAppEntries: MetadataRoute.Sitemap = APPS.filter(
    (app) => app.status === "live" || app.status === "coming-soon"
  ).map((app) => ({
    url: `${APPS_SITE_URL}/apps/${app.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: app.status === "live" ? 0.8 : 0.6,
  }));

  const { positions } = await getPublicCareersPayload();
  const careerRoleEntries: MetadataRoute.Sitemap = positions.map((role) => ({
    url: `${APPS_SITE_URL}/careers/${role.slug}`,
    lastModified: role.updatedAt,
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
