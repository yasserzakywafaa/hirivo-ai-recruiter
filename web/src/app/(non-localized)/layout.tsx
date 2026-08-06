import { Metadata, ResolvingMetadata } from "next";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import AppContentClient from "@/src/lib/application/AppContentClient";
import AppContentServer from "@/src/lib/application/AppContentServer";
import AppContextProviders from "@/src/lib/application/AppContextProviders";
import LoaderLogo from "@/src/components/shared/Loader/LoaderLogo/LoaderLogo";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { NextIntlClientProvider } from "next-intl";
import PageContainer from "@/src/components/shared/PageContainer/PageContainer";
import { Suspense } from "react";
import { getCookiePolicySSR } from "@/src/lib/utils/getCookiePolicySSR";

type tParams = Promise<{ locale: LocaleCodeEnum }>;

export const generateMetadata = async (
  { params }: { params: tParams },
  parent: ResolvingMetadata
): Promise<Metadata> => {
  const storedParams = await params;
  const { locale } = storedParams;
  return {
    title: "Hirivo",
    description:
      "Streamline your hiring process with powerful AI automation and qualify candidates 20x faster with AI Recruiter.",
    keywords:
      "ai recruiter, ai recruitment, ai and recruiting, recruiter ai, artificial intelligence and recruiting, ai recruiting tools, hire ai, ai hiring, ai recruitment platform, hr ai tools, ai in hiring, artificial intelligence hiring, ai recruiting companies, ai tools for recruitment, ai hiring tools, mya ai, fetcher ai, ai sourcing tools, recruiting ai tools, best ai recruiting tools, hiring video, ai candidate sourcing, resume job matcher, resume and job description match free, ai for hiring, ai powered recruiting, ai recruitment technologies, recruiting ai technology",
    openGraph: {
      title: "Hirivo.",
      description:
        "Streamline your hiring process with powerful AI automation and qualify candidates 20x faster with AI Recruiter.",
      url: APP_CONSTANTS.APP_URL,
      type: "website",
      locale: locale,
      siteName: "Hirivo",
    },
  };
};

export type NonLocalizedLayoutProps = {
  children: React.ReactNode;
};

const NonLocalizedLayout = async (props: Readonly<NonLocalizedLayoutProps>) => {
  const { children } = props;
  const { userCountryCode, showCookieBanner } = await getCookiePolicySSR();

  return (
    <NextIntlClientProvider>
      <AppContextProviders>
        <Suspense fallback={<LoaderLogo />}>
          <AppContentServer>
            <AppContentClient
              cookiesProps={{ userCountryCode, showCookieBanner }}
            >
              <PageContainer>{children}</PageContainer>
            </AppContentClient>
          </AppContentServer>
        </Suspense>
      </AppContextProviders>
    </NextIntlClientProvider>
  );
};

export default NonLocalizedLayout;
