import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { toMetadataBase } from "@/src/lib/utils/url";
import JobDetailsPageContent from "./jobDetailsPageContent";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { Metadata } from "next";
import { getCompanyBySlug } from "@/src/lib/api/(services)/company";
import { getJobBySlug } from "@/src/lib/api/(services)/jobs";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import routes from "@/src/lib/application/routes";

type Params = Promise<{
  locale: LocaleCodeEnum;
  companySlug: string;
  jobSlug: string;
}>;

export const generateMetadata = async ({
  params,
}: {
  params: Params;
}): Promise<Metadata> => {
  // const { locale, companySlug, jobSlug } = await params;
  const storedParams = await params;

  // Decode the URL-encoded slug before making the API call
  storedParams.jobSlug = decodeURIComponent(storedParams.jobSlug);
  storedParams.companySlug = decodeURIComponent(storedParams.companySlug);

  const { locale, companySlug, jobSlug } = storedParams;
  const t = await getTranslations({ locale });
  const job = await getJobBySlug(jobSlug);
  const company = await getCompanyBySlug(companySlug);

  if (!company || !job) notFound();

  const title = `${job.jobParams.title} | ${company.name}`;
  const description = job.jobParams.description.slice(0, 155);
  const url = `${APP_CONSTANTS.APP_URL}/${locale}${routes.jobs.root}/${companySlug}/${jobSlug}`;
  const siteName = t("APP_NAME");
  const images = [
    {
      url: `${APP_CONSTANTS.APP_URL}/images/hirivo_og.svg`,
      width: 921,
      height: 219,
    },
  ];
  const alternateLanguages = {
    [LocaleCodeEnum.ENGLISH]: `${APP_CONSTANTS.MAIN_URL}/en${routes.jobs.job(
      companySlug,
      jobSlug
    )}`,
    [LocaleCodeEnum.GERMAN]: `${APP_CONSTANTS.MAIN_URL}/de${routes.jobs.job(
      companySlug,
      jobSlug
    )}`,
    [LocaleCodeEnum.ARABIC]: `${APP_CONSTANTS.MAIN_URL}/ar${routes.jobs.job(
      companySlug,
      jobSlug
    )}`,
  };

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url,
      type: "website",
      locale,
      siteName,
      images: company.logo ? [company.logo] : images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [company.logo ?? ""],
    },
    alternates: {
      canonical: url,
      languages: alternateLanguages,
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

const JobDetailsPage = async ({ params }: { params: Params }) => {
  const storedParams = await params;

  // Decode the URL-encoded slugs before making the API call
  const decodedJobSlug = decodeURIComponent(storedParams.jobSlug);
  const decodedCompanySlug = decodeURIComponent(storedParams.companySlug);
  const { locale } = storedParams;

  const job = await getJobBySlug(decodedJobSlug);
  const company = await getCompanyBySlug(decodedCompanySlug);

  if (!company || !job) notFound();

  // Helper function to parse location string (e.g., "Madrid, Spain" -> { city: "Madrid", country: "Spain" })
  const parseLocation = (
    location: string
  ): { city?: string; country?: string } => {
    if (!location) return {};

    // Try to split by comma and extract city and country
    const parts = location.split(",").map((part) => part.trim());

    if (parts.length >= 2) {
      return {
        city: parts[0],
        country: parts[parts.length - 1],
      };
    }

    // If no comma, return the whole string as city
    return {
      city: location,
    };
  };

  // Generate JobPosting structured data
  const jobPostingStructuredData: any = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.jobParams.title,
    description: job.jobParams.description,
    identifier: {
      "@type": "PropertyValue",
      name: company.name,
      value: job._id || job.slug,
    },
    datePosted: job.createdAt
      ? new Date(job.createdAt).toISOString()
      : new Date().toISOString(),
    validThrough: job.updatedAt
      ? new Date(
          new Date(job.updatedAt).getTime() + 90 * 24 * 60 * 60 * 1000
        ).toISOString()
      : new Date(new Date().getTime() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    employmentType: job.jobParams.type || "FULL_TIME",
    hiringOrganization: {
      "@type": "Organization",
      name: company.name,
      sameAs: company.website || APP_CONSTANTS.MAIN_URL,
      logo:
        company.logo ||
        `${APP_CONSTANTS.MAIN_URL}/images/hirivo_og.svg`,
    },
    url: `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.jobs.job(
      decodedCompanySlug,
      decodedJobSlug
    )}`,
  };

  // Best practice: Only include fields with actual data - never use "N/A" or placeholders
  if (job.jobParams.location) {
    const parsedLocation = parseLocation(job.jobParams.location);
    const address: any = {
      "@type": "PostalAddress",
    };

    if (parsedLocation.city) {
      address.addressLocality = parsedLocation.city;
    }

    if (parsedLocation.country) {
      address.addressCountry = parsedLocation.country;
    }

    // If we couldn't parse city/country, use the full location string as addressLocality
    // This ensures we always have at least addressLocality when location exists
    if (!parsedLocation.city && !parsedLocation.country) {
      address.addressLocality = job.jobParams.location;
    }

    // Note: We intentionally omit optional fields (streetAddress, addressRegion, postalCode)
    // if not provided by the recruiter, as per Schema.org best practices:
    // - Never include fields with placeholder values like "N/A"
    // - Only include fields with actual, meaningful data
    // - Optional fields should be omitted entirely if not available

    jobPostingStructuredData.jobLocation = {
      "@type": "Place",
      address,
    };
  }

  if (job.jobParams.salary) {
    jobPostingStructuredData.baseSalary = {
      "@type": "MonetaryAmount",
      currency: job.jobParams.currency || "USD",
      value: {
        "@type": "QuantitativeValue",
        value: job.jobParams.salary,
        unitText: "MONTH",
      },
    };
  }

  if (job.jobParams.requirements) {
    jobPostingStructuredData.qualifications = job.jobParams.requirements;
  }

  if (job.jobParams.technologies && job.jobParams.technologies.length > 0) {
    jobPostingStructuredData.skills = job.jobParams.technologies.join(", ");
  }

  if (job.jobParams.timezone) {
    jobPostingStructuredData.workHours = job.jobParams.timezone;
  }

  if (job.jobParams.industry) {
    jobPostingStructuredData.industry = job.jobParams.industry;
  }

  return (
    <>
      {/* JobPosting Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jobPostingStructuredData),
        }}
      />
      <JobDetailsPageContent
        job={job}
        company={company}
        companySlug={decodedCompanySlug}
      />
    </>
  );
};

export default JobDetailsPage;
