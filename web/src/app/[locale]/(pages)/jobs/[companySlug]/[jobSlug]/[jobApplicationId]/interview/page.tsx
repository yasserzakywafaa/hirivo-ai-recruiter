import { Metadata, ResolvingMetadata } from "next";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { toMetadataBase } from "@/src/lib/utils/url";
import InterviewPageContent from "./features/InterviewPageContent";
import { getCompanyBySlug } from "@/src/lib/api/(services)/company";
import { getJobBySlug } from "@/src/lib/api/(services)/jobs";
import { notFound } from "next/navigation";
import routes from "@/src/lib/application/routes";

type tParams = Promise<{
  locale: string;
  companySlug: string;
  jobSlug: string;
  jobApplicationId: string;
}>;

export const generateMetadata = async (
  { params }: { params: tParams },
  parent: ResolvingMetadata
): Promise<Metadata> => {
  const storedParams = await params;
  const { locale, companySlug, jobSlug, jobApplicationId } = storedParams;

  const job = await getJobBySlug(jobSlug);
  const company = await getCompanyBySlug(companySlug);

  if (!company || !job) notFound();

  return {
    title: job.jobParams.title,
    description: job.jobParams.description.slice(0, 155),
    openGraph: {
      title: job.jobParams.title,
      description: job.jobParams.description.slice(0, 155),
      url: `${APP_CONSTANTS.APP_URL}${routes.jobs.interview(
        companySlug,
        jobSlug,
        jobApplicationId
      )}`,
      type: "website",
      locale: locale,
      siteName: company.name,
    },
    alternates: {
      canonical: `${APP_CONSTANTS.APP_URL}${routes.jobs.interview(
        companySlug,
        jobSlug,
        jobApplicationId
      )}`,
    },
    robots: {
      index: true,
      follow: true,
    },
    twitter: {
      card: "summary_large_image",
      title: job.jobParams.title,
      description: job.jobParams.description.slice(0, 155),
      images: [company.logo ?? ""],
    },
    category: "jobs",
    authors: [{ name: company.name }],
    publisher: company.name,
    metadataBase: toMetadataBase(APP_CONSTANTS.APP_URL),
  };
};

interface InterviewPageProps {
  params: Promise<{
    locale: string;
    companySlug: string;
    jobSlug: string;
    jobApplicationId: string;
  }>;
}

const InterviewPage = async ({ params }: InterviewPageProps) => {
  const storedParams = await params;
  const { locale, companySlug, jobSlug, jobApplicationId } = storedParams;

  return (
    <InterviewPageContent
      locale={locale}
      companySlug={companySlug}
      jobSlug={jobSlug}
      jobApplicationId={jobApplicationId}
    />
  );
};

export default InterviewPage;
