import { getLocale, getTranslations } from "next-intl/server";

import AiAndRecruiting from "./features/ai-and-recruiting";
import AiRecruiter from "./features/ai-recruiter";
import AiRecruitment from "./features/ai-recruitment";
import ArtificialIntelligenceAndRecruiting from "./features/artificial-intelligence-and-recruiting";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import { Divider } from "@mui/material";
import FAQ from "@/src/app/features/FAQ";
import FeatureShowcase from "@/src/app/features/Features/FeatureShowcase";
import Features from "@/src/app/features/Features/Features";
import Hero from "@/src/app/features/Hero/Hero";
import ImpactStats from "@/src/app/features/ImpactStats";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { generateMetadata as MainLocalePageMetadata } from "../../../page";
import { Metadata } from "next";
import RecruiterAi from "./features/recruiter-ai";
import { notFound } from "next/navigation";
import { generateMetadata as notFoundMetadata } from "../../not-found";

export enum LandingPagesEnum {
  AI_AND_RECRUITING = "ai-and-recruiting",
  AI_RECRUITER = "ai-recruiter",
  AI_RECRUITMENT = "ai-recruitment",
  ARTIFICIAL_INTELLIGENCE_AND_RECRUITING = "artificial-intelligence-and-recruiting",
  RECRUITER_AI = "recruiter-ai",
}

export const ALLOWED_TOPICS = [
  LandingPagesEnum.AI_AND_RECRUITING,
  LandingPagesEnum.AI_RECRUITER,
  LandingPagesEnum.AI_RECRUITMENT,
  LandingPagesEnum.ARTIFICIAL_INTELLIGENCE_AND_RECRUITING,
  LandingPagesEnum.RECRUITER_AI,
];

export const generateStaticParams = async () => {
  const ALLOWED_LOCALES = Object.values(LocaleCodeEnum);

  return ALLOWED_LOCALES.flatMap((locale) =>
    ALLOWED_TOPICS.map((topic) => ({
      locale,
      topic,
    }))
  );
};

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ topic: LandingPagesEnum }>;
}): Promise<Metadata> => {
  const { topic } = await params;
  const locale = (await getLocale()) as LocaleCodeEnum;

  // Import the metadata generator from the specific feature component
  // An unknown URL: use the 404 page's title and noindex, not the home page's.
  if (!ALLOWED_TOPICS.includes(topic)) return notFoundMetadata();

  let metadataGenerator;
  switch (topic) {
    case LandingPagesEnum.AI_AND_RECRUITING:
      metadataGenerator = (await import("./features/ai-and-recruiting"))
        .generateMetadata;
      break;
    case LandingPagesEnum.AI_RECRUITER:
      metadataGenerator = (await import("./features/ai-recruiter"))
        .generateMetadata;
      break;
    case LandingPagesEnum.AI_RECRUITMENT:
      metadataGenerator = (await import("./features/ai-recruitment"))
        .generateMetadata;
      break;
    case LandingPagesEnum.ARTIFICIAL_INTELLIGENCE_AND_RECRUITING:
      metadataGenerator = (
        await import("./features/artificial-intelligence-and-recruiting")
      ).generateMetadata;
      break;
    case LandingPagesEnum.RECRUITER_AI:
      metadataGenerator = (await import("./features/recruiter-ai"))
        .generateMetadata;
      break;
  }

  if (metadataGenerator) {
    return metadataGenerator(locale);
  }

  // Fallback metadata if no specific metadata is found
  return MainLocalePageMetadata({ params: Promise.resolve({ locale }) });
};

type LandingPageProps = {
  params: Promise<{ topic: LandingPagesEnum }>;
};

const LandingPage = async ({ params }: LandingPageProps) => {
  const { topic } = await params;
  const locale = (await getLocale()) as LocaleCodeEnum;
  const t = await getTranslations({ locale });
  const tLandingPages = await getTranslations("LANDING_PAGES");

  const TOPIC_CONFIG = {
    [LandingPagesEnum.AI_AND_RECRUITING]: {
      hero: {
        title: tLandingPages("AI_AND_RECRUITING.HERO.TITLE"),
        titleHighlight: tLandingPages("AI_AND_RECRUITING.HERO.TITLE_HIGHLIGHT"),
        subTitle: tLandingPages("AI_AND_RECRUITING.HERO.SUBTITLE"),
      },
    },
    [LandingPagesEnum.AI_RECRUITER]: {
      hero: {
        title: tLandingPages("AI_RECRUITER.HERO.TITLE"),
        titleHighlight: tLandingPages("AI_RECRUITER.HERO.TITLE_HIGHLIGHT"),
        subTitle: tLandingPages("AI_RECRUITER.HERO.SUBTITLE"),
      },
    },
    [LandingPagesEnum.AI_RECRUITMENT]: {
      hero: {
        title: tLandingPages("AI_RECRUITMENT.HERO.TITLE"),
        titleHighlight: tLandingPages("AI_RECRUITMENT.HERO.TITLE_HIGHLIGHT"),
        subTitle: tLandingPages("AI_RECRUITMENT.HERO.SUBTITLE"),
      },
    },
    [LandingPagesEnum.ARTIFICIAL_INTELLIGENCE_AND_RECRUITING]: {
      hero: {
        title: tLandingPages(
          "ARTIFICIAL_INTELLIGENCE_AND_RECRUITING.HERO.TITLE"
        ),
        titleHighlight: tLandingPages(
          "ARTIFICIAL_INTELLIGENCE_AND_RECRUITING.HERO.TITLE_HIGHLIGHT"
        ),
        subTitle: tLandingPages(
          "ARTIFICIAL_INTELLIGENCE_AND_RECRUITING.HERO.SUBTITLE"
        ),
      },
    },
    [LandingPagesEnum.RECRUITER_AI]: {
      hero: {
        title: tLandingPages("RECRUITER_AI.HERO.TITLE"),
        titleHighlight: tLandingPages("RECRUITER_AI.HERO.TITLE_HIGHLIGHT"),
        subTitle: tLandingPages("RECRUITER_AI.HERO.SUBTITLE"),
      },
    },
  };

  const topicConfig = TOPIC_CONFIG[topic as keyof typeof TOPIC_CONFIG];

  if (!topicConfig) {
    return notFound();
  }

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

  const renderPageContent = () => {
    switch (topic) {
      case LandingPagesEnum.AI_AND_RECRUITING:
        return <AiAndRecruiting />;
      case LandingPagesEnum.AI_RECRUITER:
        return <AiRecruiter />;
      case LandingPagesEnum.AI_RECRUITMENT:
        return <AiRecruitment />;
      case LandingPagesEnum.ARTIFICIAL_INTELLIGENCE_AND_RECRUITING:
        return <ArtificialIntelligenceAndRecruiting />;
      case LandingPagesEnum.RECRUITER_AI:
        return <RecruiterAi />;
      default:
        return notFound();
    }
  };

  return (
    <>
      {/* FAQPage Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqStructuredData),
        }}
      />
      <Container>
        <Hero
          title={topicConfig.hero.title}
          tileHighlight={topicConfig.hero.titleHighlight}
          subheader={topicConfig.hero.subTitle}
        />
        <Box>
          {renderPageContent()}
          <Divider />

          <Features />
          <Divider />

          <FeatureShowcase />
          <Divider />

          <ImpactStats />
          <Divider />

          <FAQ />
        </Box>
      </Container>
    </>
  );
};

export default LandingPage;
