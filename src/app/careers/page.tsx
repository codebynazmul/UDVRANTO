import type { Metadata } from "next";

import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { CareersPortalClient } from "@/components/careers/CareersPortalClient";
import { APPS_SITE_URL } from "@/data/apps";
import { getPublicCareersPayload } from "@/lib/recruitment-store";

export const dynamic = "force-dynamic";

const PAGE_TITLE = "Careers at UDVRANTO Studio | Build the Impossible";
const PAGE_DESCRIPTION =
  "Join UDVRANTO Studio to build the future of Android apps, web software, AI agents, games, QA, design and digital innovation. Explore career opportunities or join our Talent Pool.";
const CANONICAL_URL = `${APPS_SITE_URL}/careers`;

export const metadata: Metadata = {
  title: {
    absolute: PAGE_TITLE,
  },
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: CANONICAL_URL,
  },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: CANONICAL_URL,
    siteName: "UDVRANTO Studio",
    type: "website",
    images: [
      {
        url: "/logos/udvranto-logo-square.png",
        width: 1254,
        height: 1254,
        alt: "Careers at UDVRANTO Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ["/logos/udvranto-logo-square.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function CareersPage() {
  const payload = await getPublicCareersPayload();

  return (
    <div className="min-h-screen flex flex-col bg-[#050810]">
      <Header />
      <main className="flex-1">
        <CareersPortalClient
          initialDepartments={payload.departments}
          initialPositions={payload.positions}
          initialStats={payload.stats}
        />
      </main>
      <Footer />
    </div>
  );
}
