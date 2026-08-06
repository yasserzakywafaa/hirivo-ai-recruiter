import { Metadata, ResolvingMetadata } from "next";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import END_POINTS from "@/src/lib/application/shared/endpoints";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import PricingPageContent from "./pricingPageContent";
import { Product } from "@/src/lib/types/payment";
import { SubscriptionPlanEnum } from "@/src/lib/types/user";
import { getTranslations } from "next-intl/server";
import routes from "@/src/lib/application/routes";

type tParams = Promise<{ locale: LocaleCodeEnum }>;

// Only fetch when the API base is a real, non-local absolute URL. Without a
// configured backend the endpoint resolves to something like
// "http://localhost:undefined/..." which stalls Next's patched fetch during
// the static build (hitting the 60s page-generation timeout).
function isFetchableApiUrl(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    if (protocol !== "http:" && protocol !== "https:") return false;
    if (hostname === "localhost" || hostname === "127.0.0.1") return false;
    return true;
  } catch {
    return false;
  }
}

// Fetch products and prices from API
async function fetchProductsWithPrices(): Promise<Product[]> {
  const endpoint = END_POINTS.PAYMENTS.GET_PRODUCTS_LIST_WITH_PRICES;

  if (!isFetchableApiUrl(endpoint)) {
    return [];
  }

  try {
    const response = await fetch(endpoint, {
      next: { revalidate: 3600 }, // Revalidate every hour
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      console.warn(
        `⚠️ Failed to fetch products for pricing structured data: ${response.status}`
      );
      return [];
    }

    const products: Product[] = await response.json();
    return products || [];
  } catch (error) {
    console.error(
      `❌ Error fetching products for pricing structured data:`,
      error
    );
    return [];
  }
}

// Helper function to get monthly price for a plan
function getMonthlyPrice(
  products: Product[],
  planName: SubscriptionPlanEnum
): { price: number; currency: string } | null {
  const planNameLower = planName.toLowerCase();

  const product = products.find((p) =>
    p.name.toLowerCase().includes(planNameLower)
  );

  if (!product || !product.prices || product.prices.length === 0) return null;

  // Find monthly recurring price
  const monthlyPrice = product.prices.find(
    (price) => price.recurring?.interval === "month"
  );

  if (!monthlyPrice || !monthlyPrice.unit_amount) return null;

  return {
    price: monthlyPrice.unit_amount / 100, // Convert cents to dollars
    currency: monthlyPrice.currency.toUpperCase(),
  };
}

export const generateMetadata = async (
  { params }: { params: tParams },
  parent: ResolvingMetadata
): Promise<Metadata> => {
  const storedParams = await params;
  const { locale } = storedParams;
  const t = await getTranslations();
  const siteName = t("APP_NAME");
  const title = t("PAGES.PRICING.META_DATA.TITLE");
  const description = t("PAGES.PRICING.META_DATA.DESCRIPTION");
  const keywords = t("PAGES.PRICING.META_DATA.KEYWORDS");
  const url = `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.pricing}`;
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
        [LocaleCodeEnum.ENGLISH]: `${APP_CONSTANTS.MAIN_URL}/en${routes.pricing}`,
        [LocaleCodeEnum.GERMAN]: `${APP_CONSTANTS.MAIN_URL}/de${routes.pricing}`,
        [LocaleCodeEnum.ARABIC]: `${APP_CONSTANTS.MAIN_URL}/ar${routes.pricing}`,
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

const PricingPage = async ({ params }: { params: tParams }) => {
  const storedParams = await params;
  const { locale } = storedParams;
  const t = await getTranslations({ locale });

  // Fetch products and prices
  const products = await fetchProductsWithPrices();

  // Helper function to build offer with real pricing
  const buildOffer = (
    planName: SubscriptionPlanEnum,
    titleKey: Parameters<typeof t>[0],
    descriptionKey: Parameters<typeof t>[0],
    url: string
  ) => {
    const priceData = getMonthlyPrice(products, planName);

    // Base offer structure
    const baseOffer: any = {
      "@type": "Offer",
      name: t(titleKey as any),
      description: t(descriptionKey as any),
      availability: "https://schema.org/InStock",
      url: url,
    };

    // For Enterprise, omit price field (custom pricing - contact for quote)
    if (planName === SubscriptionPlanEnum.Enterprise) {
      // Don't include price or priceCurrency for Enterprise
      return baseOffer;
    }

    // For plans with real pricing data (Basic, Standard, Growth should all have pricing)
    if (priceData) {
      baseOffer.price = priceData.price.toString();
      baseOffer.priceCurrency = priceData.currency;
      return baseOffer;
    }

    // Fallback: If pricing data is not available, omit price fields
    // This shouldn't happen in production (all plans should have Stripe pricing),
    // but handles edge cases gracefully by omitting price rather than showing incorrect data
    return baseOffer;
  };

  // Generate Service structured data with real offers
  const serviceStructuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: t("APP_NAME"),
    description: t("PAGES.PRICING.META_DATA.DESCRIPTION"),
    provider: {
      "@type": "Organization",
      name: t("APP_NAME"),
      url: APP_CONSTANTS.MAIN_URL,
      logo: `${APP_CONSTANTS.MAIN_URL}/images/hirivo_og.svg`,
    },
    areaServed: "Worldwide",
    serviceType: "Recruitment Software",
    offers: [
      buildOffer(
        SubscriptionPlanEnum.Basic,
        "COMPONENTS.PRICING.PACKAGES.BASIC.TITLE",
        "COMPONENTS.PRICING.PACKAGES.BASIC.DESCRIPTION",
        `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.auth.register}`
      ),
      buildOffer(
        SubscriptionPlanEnum.Standard,
        "COMPONENTS.PRICING.PACKAGES.STANDARD.TITLE",
        "COMPONENTS.PRICING.PACKAGES.STANDARD.DESCRIPTION",
        `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.auth.register}`
      ),
      buildOffer(
        SubscriptionPlanEnum.Growth,
        "COMPONENTS.PRICING.PACKAGES.GROWTH.TITLE",
        "COMPONENTS.PRICING.PACKAGES.GROWTH.DESCRIPTION",
        `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.auth.register}`
      ),
      buildOffer(
        SubscriptionPlanEnum.Enterprise,
        "COMPONENTS.PRICING.PACKAGES.ENTERPRISE.TITLE",
        "COMPONENTS.PRICING.PACKAGES.ENTERPRISE.DESCRIPTION",
        `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.bookDiscoveryCall}`
      ),
    ],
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
    <>
      {/* Service Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(serviceStructuredData),
        }}
      />
      {/* FAQPage Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqStructuredData),
        }}
      />
      <PricingPageContent />
    </>
  );
};

export default PricingPage;
