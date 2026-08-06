import { Metadata, ResolvingMetadata } from "next";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import DemoPageContent from "./demoPageContent";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { getTranslations } from "next-intl/server";
import routes from "@/src/lib/application/routes";

type tParams = Promise<{ locale: LocaleCodeEnum }>;

export const generateMetadata = async (
  { params }: { params: tParams },
  parent: ResolvingMetadata
): Promise<Metadata> => {
  const storedParams = await params;
  const { locale } = storedParams;
  const t = await getTranslations({ locale });
  const title = t("DEMO.META_DATA.TITLE");
  const description = t("DEMO.META_DATA.DESCRIPTION");
  const keywords = t("DEMO.META_DATA.KEYWORDS");
  const url = `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.tryDemo}`;
  const siteName = t("APP_NAME");
  const images = [
    {
      url: `${APP_CONSTANTS.MAIN_URL}/images/hirivo_og.svg`,
      width: 921,
      height: 219,
    },
  ];
  return {
    title,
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
        [LocaleCodeEnum.ENGLISH]: `${APP_CONSTANTS.MAIN_URL}/en${routes.tryDemo}`,
        [LocaleCodeEnum.GERMAN]: `${APP_CONSTANTS.MAIN_URL}/de${routes.tryDemo}`,
        [LocaleCodeEnum.ARABIC]: `${APP_CONSTANTS.MAIN_URL}/ar${routes.tryDemo}`,
      },
    },
    robots: {
      index: true,
      follow: true,
    },
  };
};

const DemoPage = async ({ params }: { params: tParams }) => {
  const storedParams = await params;
  const { locale } = storedParams;
  const t = await getTranslations({ locale });

  // Generate SoftwareApplication structured data for Demo
  const softwareApplicationStructuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: `${t("APP_NAME")} - Demo`,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web Browser",
    description: t("DEMO.META_DATA.DESCRIPTION"),
    url: `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.tryDemo}`,
    screenshot: `${APP_CONSTANTS.MAIN_URL}/images/hirivo_og.svg`,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.tryDemo}`,
    },
    publisher: {
      "@type": "Organization",
      name: t("APP_NAME"),
      url: APP_CONSTANTS.MAIN_URL,
      logo: `${APP_CONSTANTS.MAIN_URL}/images/hirivo_og.svg`,
    },
    inLanguage: locale,
    featureList: [
      t("DEMO.META_DATA.DESCRIPTION"),
      "AI-powered candidate screening",
      "Video interview automation",
      "Real-time assessment",
    ],
  };

  // Generate Service structured data
  const serviceStructuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${t("APP_NAME")} Demo`,
    description: t("DEMO.META_DATA.DESCRIPTION"),
    provider: {
      "@type": "Organization",
      name: t("APP_NAME"),
      url: APP_CONSTANTS.MAIN_URL,
      logo: `${APP_CONSTANTS.MAIN_URL}/images/hirivo_og.svg`,
    },
    areaServed: "Worldwide",
    serviceType: "Software Demo",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.tryDemo}`,
    },
  };

  return (
    <>
      {/* SoftwareApplication Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(softwareApplicationStructuredData),
        }}
      />
      {/* Service Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(serviceStructuredData),
        }}
      />
      <DemoPageContent />
    </>
  );
};

export default DemoPage;
