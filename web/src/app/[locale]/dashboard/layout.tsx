import { Metadata, ResolvingMetadata } from "next";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import DashboardPageContainer from "@/src/components/dashboard/DashboardPageContainer/DashboardPageContainer";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import React from "react";
import routes from "@/src/lib/application/routes";

type tParams = Promise<{ locale: string }>;

export const generateMetadata = async (
  { params }: { params: tParams },
  parent: ResolvingMetadata
): Promise<Metadata> => {
  const storedParams = await params;
  const { locale } = storedParams;
  return {
    title: "Dashboard- Hirivo",
    description:
      "Streamline your hiring process with powerful AI automation and qualify candidates 20x faster with AI Recruiter.",
    keywords:
      "ai recruiter, ai recruitment, ai and recruiting, recruiter ai, artificial intelligence and recruiting, ai recruiting tools, hire ai, ai hiring, ai recruitment platform, hr ai tools, ai in hiring, artificial intelligence hiring, ai recruiting companies, ai tools for recruitment, ai hiring tools, mya ai, fetcher ai, ai sourcing tools, recruiting ai tools, best ai recruiting tools, hiring video, ai candidate sourcing, resume job matcher, resume and job description match free, ai for hiring, ai powered recruiting, ai recruitment technologies, recruiting ai technology",
    openGraph: {
      title: "Dashboard- Hirivo",
      description:
        "Streamline your hiring process with powerful AI automation and qualify candidates 20x faster with AI Recruiter.",
      url: `${APP_CONSTANTS.APP_URL}${routes.dashboard.root}`,
      type: "website",
      locale: locale,
      siteName: "Hirivo",
    },
    alternates: {
      canonical: `${APP_CONSTANTS.APP_URL}${routes.dashboard.root}`,
      languages: {
        [LocaleCodeEnum.ENGLISH]: `${APP_CONSTANTS.APP_URL}/en${routes.dashboard.root}`,
        [LocaleCodeEnum.GERMAN]: `${APP_CONSTANTS.APP_URL}/de${routes.dashboard.root}`,
        [LocaleCodeEnum.ARABIC]: `${APP_CONSTANTS.APP_URL}/ar${routes.dashboard.root}`,
      },
    },
    robots: {
      index: false,
      follow: false,
    },
  };
};

export interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = (props: Readonly<DashboardLayoutProps>) => {
  const { children } = props;

  return <DashboardPageContainer>{children}</DashboardPageContainer>;
};

export default DashboardLayout;
