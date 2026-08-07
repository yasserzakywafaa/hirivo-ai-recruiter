import { Box, Container } from "@mui/material";
import { getTranslations, setRequestLocale } from "next-intl/server";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import CtaBand from "../features/CtaBand";
import Description from "../features/Description";
import DotGridBackdrop from "@/src/components/shared/visuals/DotGridBackdrop";
import FAQ from "../features/FAQ";
import GrainOverlay from "@/src/components/shared/visuals/GrainOverlay";
import FeatureShowcase from "../features/Features/FeatureShowcase";
import Features from "../features/Features/Features";
import Hero from "../features/Hero/Hero";
import ImpactStats from "../features/ImpactStats";
import { Locale } from "next-intl";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { Metadata } from "next";
import PageContainer from "@/src/components/shared/PageContainer/PageContainer";
import routes from "@/src/lib/application/routes";

type LocalePageProps = {
  params: Promise<{ locale: Locale }>;
};

type tParams = Promise<{ locale: LocaleCodeEnum }>;

export async function generateMetadata({
  params,
}: {
  params: tParams;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  const url = `${APP_CONSTANTS.URL}/${locale}`;
  const siteName = t("APP_NAME");
  const title = t("META_DATA.TITLE");
  const description = t("META_DATA.DESCRIPTION");
  const keywords = t("META_DATA.KEYWORDS");

  const images = [
    {
      url: `${APP_CONSTANTS.URL}/images/hirivo_og.svg`,
      width: 921,
      height: 219,
    },
  ];

  return {
    title: {
      absolute: title,
    },
    description,
    keywords,
    openGraph: {
      title,
      description,
      url,
      type: "website",
      locale,
      siteName,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images,
    },
    alternates: {
      canonical: url,
      languages: {
        [LocaleCodeEnum.ENGLISH]: `${APP_CONSTANTS.URL}/en`,
        [LocaleCodeEnum.GERMAN]: `${APP_CONSTANTS.URL}/de`,
        [LocaleCodeEnum.ARABIC]: `${APP_CONSTANTS.URL}/ar`,
        [LocaleCodeEnum.FRENCH]: `${APP_CONSTANTS.URL}/fr`,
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
  };
}

export const generateStaticParams = async () => {
  return Object.values(LocaleCodeEnum).map((locale) => ({
    locale: locale.toLowerCase(),
  }));
};

const LocalePage = async ({ params }: LocalePageProps) => {
  const { locale } = await params;

  // Enable static rendering
  setRequestLocale(locale);

  const t = await getTranslations();

  // Generate Organization structured data
  const organizationStructuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: t("APP_NAME"),
    url: APP_CONSTANTS.URL,
    logo: `${APP_CONSTANTS.URL}/images/hirivo_og.svg`,
    description: t("META_DATA.DESCRIPTION"),
    sameAs: [
      routes.external.linkedin,
      routes.external.facebook,
      routes.external.instagram,
      routes.external.youtube,
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "Customer Service",
      availableLanguage: ["English", "German", "Arabic"],
    },
  };

  // Generate FAQPage structured data
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: t("FAQ.Q1.QUESTION"),
        acceptedAnswer: {
          "@type": "Answer",
          text: t("FAQ.Q1.ANSWER"),
        },
      },
      {
        "@type": "Question",
        name: t("FAQ.Q2.QUESTION"),
        acceptedAnswer: {
          "@type": "Answer",
          text: t("FAQ.Q2.ANSWER"),
        },
      },
      {
        "@type": "Question",
        name: t("FAQ.Q3.QUESTION"),
        acceptedAnswer: {
          "@type": "Answer",
          text: t("FAQ.Q3.ANSWER"),
        },
      },
      {
        "@type": "Question",
        name: t("FAQ.Q4.QUESTION"),
        acceptedAnswer: {
          "@type": "Answer",
          text: t("FAQ.Q4.ANSWER"),
        },
      },
      {
        "@type": "Question",
        name: t("FAQ.Q5.QUESTION"),
        acceptedAnswer: {
          "@type": "Answer",
          text: t("FAQ.Q5.ANSWER"),
        },
      },
      {
        "@type": "Question",
        name: t("FAQ.Q6.QUESTION"),
        acceptedAnswer: {
          "@type": "Answer",
          text: t("FAQ.Q6.ANSWER"),
        },
      },
      {
        "@type": "Question",
        name: t("FAQ.Q7.QUESTION"),
        acceptedAnswer: {
          "@type": "Answer",
          text: t("FAQ.Q7.ANSWER"),
        },
      },
    ],
  };

  return (
    <PageContainer>
      {/* Organization Structured Data (includes reviews) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationStructuredData),
        }}
      />
      {/* FAQPage Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqStructuredData),
        }}
      />
      {/* Decorative, static brand backdrop (mesh gradient + dot grid) behind the hero */}
      <Box sx={{ position: "relative", overflow: "hidden" }}>
        <DotGridBackdrop />
        <GrainOverlay opacity={0.035} />
        <Container sx={{ position: "relative", zIndex: 1 }}>
          <Hero
            title={t("HERO.HEADER")}
            tileHighlight={t("HERO.HEADER_HIGHLIGHT")}
            subheader={t("HERO.SUBHEADER")}
          />
        </Container>
      </Box>

      <Container>
        <Box>
          <Description />

          <Features />

          <FeatureShowcase />

          <ImpactStats />

          <FAQ />
        </Box>
      </Container>

      <CtaBand />
    </PageContainer>
  );
};

export default LocalePage;
