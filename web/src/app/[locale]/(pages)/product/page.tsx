"use server";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { Metadata } from "next";
import ProductPageContent from "./features/productPageContent";
import { getTranslations } from "next-intl/server";
import routes from "@/src/lib/application/routes";

type tParams = Promise<{ locale: LocaleCodeEnum }>;

export const generateMetadata = async ({
  params,
}: {
  params: tParams;
}): Promise<Metadata> => {
  const storedParams = await params;
  const { locale } = storedParams;
  const t = await getTranslations({ locale });
  const siteName = t("APP_NAME");
  const title = t("PAGES.PRODUCT.META_DATA.TITLE");
  const description = t("PAGES.PRODUCT.META_DATA.DESCRIPTION");
  const keywords = t("PAGES.PRODUCT.META_DATA.KEYWORDS");
  const url = `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.product}`;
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
      locale: locale,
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
        [LocaleCodeEnum.ENGLISH]: `${APP_CONSTANTS.MAIN_URL}/en${routes.product}`,
        [LocaleCodeEnum.GERMAN]: `${APP_CONSTANTS.MAIN_URL}/de${routes.product}`,
        [LocaleCodeEnum.ARABIC]: `${APP_CONSTANTS.MAIN_URL}/ar${routes.product}`,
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
};

export const generateStaticParams = async () => {
  return Object.values(LocaleCodeEnum).map((locale) => ({
    locale: locale.toLowerCase(),
  }));
};

const ProductPage = async ({ params }: { params: tParams }) => {
  const storedParams = await params;
  const { locale } = storedParams;
  const t = await getTranslations({ locale });

  // Generate SoftwareApplication structured data
  const softwareApplicationStructuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: t("APP_NAME"),
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web Browser",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.auth.register}`,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "5",
      reviewCount: "3",
      bestRating: "5",
      worstRating: "1",
    },
    description: t("PAGES.PRODUCT.META_DATA.DESCRIPTION"),
    url: `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.product}`,
    screenshot: `${APP_CONSTANTS.MAIN_URL}/images/hirivo_og.svg`,
    featureList: [
      t(
        "PAGES.PRODUCT.SECTIONS.INTELLIGENT_EVOLUTION.FEATURES.AUTOMATION.TITLE"
      ),
      t(
        "PAGES.PRODUCT.SECTIONS.INTELLIGENT_EVOLUTION.FEATURES.EFFICIENCY.TITLE"
      ),
      t(
        "PAGES.PRODUCT.SECTIONS.INTELLIGENT_EVOLUTION.FEATURES.DIVERSITY.TITLE"
      ),
      t(
        "PAGES.PRODUCT.SECTIONS.INTELLIGENT_EVOLUTION.FEATURES.ANALYTICS.TITLE"
      ),
    ],
    softwareVersion: "1.0",
    releaseNotes: t("PAGES.PRODUCT.SECTIONS.ASSESSMENT.DESCRIPTION"),
    publisher: {
      "@type": "Organization",
      name: t("APP_NAME"),
      url: APP_CONSTANTS.MAIN_URL,
      logo: `${APP_CONSTANTS.MAIN_URL}/images/hirivo_og.svg`,
    },
    inLanguage: locale,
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
      <ProductPageContent locale={locale} />
    </>
  );
};

export default ProductPage;
