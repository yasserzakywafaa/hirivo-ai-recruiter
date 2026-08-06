import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { toMetadataBase } from "@/src/lib/utils/url";
import ClientJobsPageContent from "./clientJobsPageContent";
import { JobStatus } from "@/src/lib/types/job";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { Metadata } from "next";
import { getAllJobsByCompanySlug } from "@/src/lib/api/(services)/jobs";
import { getCompanyBySlug } from "@/src/lib/api/(services)/company";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import routes from "@/src/lib/application/routes";

type tParams = Promise<{ locale: LocaleCodeEnum; companySlug: string }>;

interface ClientJobsPageProps {
  params: tParams;
}

export const generateMetadata = async ({
  params,
}: {
  params: tParams;
}): Promise<Metadata> => {
  const { locale, companySlug } = await params;
  const company = await getCompanyBySlug(companySlug);

  if (!company) notFound();

  const t = await getTranslations({ locale });
  const title = company.name;
  const description = company.description?.slice(0, 155) ?? "";
  const url = `${APP_CONSTANTS.APP_URL}/${locale}${routes.jobs}/${companySlug}`;
  const siteName = t("APP_NAME");
  const images = [
    {
      url: `${APP_CONSTANTS.APP_URL}/images/hirivo_og.svg`,
      width: 921,
      height: 219,
    },
  ];

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      type: "website",
      locale: locale,
      siteName,
      images: company.logo ? [company.logo] : images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: company.logo ? [company.logo] : images,
    },
    alternates: {
      canonical: url,
      languages: {
        [LocaleCodeEnum.ENGLISH]: `${
          APP_CONSTANTS.MAIN_URL
        }/en${routes.jobs.companyJobs(companySlug)}`,
        [LocaleCodeEnum.GERMAN]: `${
          APP_CONSTANTS.MAIN_URL
        }/de${routes.jobs.companyJobs(companySlug)}`,
        [LocaleCodeEnum.ARABIC]: `${
          APP_CONSTANTS.MAIN_URL
        }/ar${routes.jobs.companyJobs(companySlug)}`,
      },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    category: "jobs",
    authors: [{ name: company.name }],
    publisher: company.name,
    metadataBase: toMetadataBase(APP_CONSTANTS.APP_URL),
  };
};

const ClientJobsPage = async ({ params }: ClientJobsPageProps) => {
  const { companySlug, locale } = await params;
  const { jobs, company } = await getAllJobsByCompanySlug(companySlug);
  const t = await getTranslations({ locale });

  // Filter only active jobs
  const activeJobs = jobs.filter(
    (job) => job.status === JobStatus.ACTIVE && job._id && companySlug
  );

  // Generate Organization structured data for the company
  const organizationStructuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    description: company.description || "",
    url: company.website || APP_CONSTANTS.MAIN_URL,
    logo:
      company.logo ||
      `${APP_CONSTANTS.MAIN_URL}/images/hirivo_og.svg`,
  };

  // Generate ItemList structured data for job listings
  const itemListStructuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${company.name} - ${t("PAGES.COMPANY_JOBS.TITLE")}`,
    description: `${t("PAGES.COMPANY_JOBS.TITLE")} at ${company.name}`,
    numberOfItems: activeJobs.length,
    itemListElement: activeJobs.map((job, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "JobPosting",
        title: job.jobParams.title,
        description: job.jobParams.description?.substring(0, 200) || "",
        identifier: {
          "@type": "PropertyValue",
          name: company.name,
          value: job._id || job.slug,
        },
        datePosted: job.createdAt
          ? new Date(job.createdAt).toISOString()
          : new Date().toISOString(),
        hiringOrganization: {
          "@type": "Organization",
          name: company.name,
          sameAs: company.website || APP_CONSTANTS.MAIN_URL,
          logo:
            company.logo ||
            `${APP_CONSTANTS.MAIN_URL}/images/hirivo_og.svg`,
        },
        jobLocation: job.jobParams.location
          ? {
              "@type": "Place",
              address: {
                "@type": "PostalAddress",
                addressLocality: job.jobParams.location,
              },
            }
          : undefined,
        url: `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.jobs.job(
          companySlug,
          job.slug
        )}`,
      },
    })),
  };

  return (
    <>
      {/* Organization Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationStructuredData),
        }}
      />
      {/* ItemList Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(itemListStructuredData),
        }}
      />
      <ClientJobsPageContent
        jobs={jobs}
        company={company}
        companySlug={companySlug}
      />
    </>
  );
};

export default ClientJobsPage;
