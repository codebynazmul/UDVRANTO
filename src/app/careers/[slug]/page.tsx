import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { APPS_SITE_URL } from "@/data/apps";

import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { CareerRoleDetailClient } from "@/components/careers/CareerRoleDetailClient";
import {
  getPublicCareersPayload,
  getPublicJobBySlug,
} from "@/lib/recruitment-store";

export const dynamic = "force-dynamic";

interface CareerRolePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CareerRolePageProps): Promise<Metadata> {
  const { slug } = await params;
  const job = await getPublicJobBySlug(slug);

  if (!job) {
    return {
      title: "Role Not Found | Careers at UDVRANTO Studio",
      robots: { index: false, follow: false },
    };
  }

  const pageTitle = `${job.title} — ${job.departmentName} | Careers at UDVRANTO Studio`;
  const canonicalUrl = `${APPS_SITE_URL}/careers/${job.slug}`;

  return {
    title: {
      absolute: pageTitle,
    },
    description: job.shortDescription,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: pageTitle,
      description: job.shortDescription,
      url: canonicalUrl,
      siteName: "UDVRANTO Studio",
      type: "website",
      images: [
        {
          url: "/logos/udvranto-logo-square.png",
          width: 1254,
          height: 1254,
          alt: job.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: job.shortDescription,
      images: ["/logos/udvranto-logo-square.png"],
    },
  };
}

export default async function CareerRoleDetailPage({
  params,
}: CareerRolePageProps) {
  const { slug } = await params;
  const job = await getPublicJobBySlug(slug);

  if (!job) {
    notFound();
  }

  const payload = await getPublicCareersPayload();
  const relatedRoles = payload.positions
    .filter(
      (p) => p.departmentSlug === job.departmentSlug && p.slug !== job.slug
    )
    .slice(0, 4);

  const isActivelyHiring =
    job.recruitmentStatus === "ACTIVELY_HIRING" && job.approvedVacancies > 0;

  const jobPostingJsonLd = isActivelyHiring
    ? {
        "@context": "https://schema.org",
        "@type": "JobPosting",
        title: job.title,
        description: `${job.overview} Responsibilities: ${job.responsibilities.join(
          " "
        )} Required Skills: ${job.technicalSkills.join(" ")}`,
        datePosted: job.updatedAt.slice(0, 10),
        ...(job.applicationDeadline
          ? { validThrough: `${job.applicationDeadline}T23:59:59+06:00` }
          : {}),
        ...(job.employmentType ? { employmentType: job.employmentType } : {}),
        hiringOrganization: {
          "@type": "Organization",
          name: "UDVRANTO Studio",
          sameAs: "https://www.udvranto.com",
          logo: "https://www.udvranto.com/logos/udvranto-logo-square.png",
        },
        totalJobOpenings: job.approvedVacancies,
        directApply: true,
        url: `${APPS_SITE_URL}/careers/${job.slug}`,
      }
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#050810]">
      {jobPostingJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jobPostingJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <Header />
      <main className="flex-1">
        <CareerRoleDetailClient
          job={job}
          departments={payload.departments}
          relatedRoles={relatedRoles}
        />
      </main>
      <Footer />
    </div>
  );
}
