import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { toMetadataBase } from "@/src/lib/utils/url";
import JobApplicationNotRelevantPageContent from "./jobApplicationNotRelevantPageContent";
import { Metadata } from "next";
import { getCompanyBySlug } from "@/src/lib/api/(services)/company";
import { getJobBySlug } from "@/src/lib/api/(services)/jobs";
import { notFound } from "next/navigation";

type Params = Promise<{ companySlug: string; jobSlug: string }>;

export const generateMetadata = async ({
  params,
}: {
  params: Params;
}): Promise<Metadata> => {
  const { companySlug, jobSlug } = await params;

  const job = await getJobBySlug(jobSlug);
  const company = await getCompanyBySlug(companySlug);

  if (!company || !job) notFound();

  return {
    title: job.jobParams.title,
    description: job.jobParams.description.slice(0, 155),
    openGraph: {
      title: job.jobParams.title,
      description: job.jobParams.description.slice(0, 155),
      images: [company.logo ?? ""],
    },
    alternates: {
      canonical: `${APP_CONSTANTS.APP_URL}/jobs/${companySlug}/${jobSlug}`,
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

const NotRelevantPage = () => {
  return <JobApplicationNotRelevantPageContent />;
};

export default NotRelevantPage;
