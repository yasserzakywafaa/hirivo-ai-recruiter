import { Box, Container, Link, Typography } from "@mui/material";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { Metadata } from "next";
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
  const url = `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.imprint}`;
  const title = t("PAGES.IMPRINT.META_DATA.TITLE");
  const description = t("PAGES.IMPRINT.META_DATA.DESCRIPTION");
  const keywords = t("PAGES.IMPRINT.META_DATA.KEYWORDS");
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
      url: url,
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
        [LocaleCodeEnum.ENGLISH]: `${APP_CONSTANTS.MAIN_URL}/en${routes.imprint}`,
        [LocaleCodeEnum.GERMAN]: `${APP_CONSTANTS.MAIN_URL}/de${routes.imprint}`,
        [LocaleCodeEnum.ARABIC]: `${APP_CONSTANTS.MAIN_URL}/ar${routes.imprint}`,
      },
    },
    robots: {
      index: true,
      follow: true,
    },
  };
};

const ImprintPage = async ({ params }: { params: tParams }) => {
  const storedParams = await params;
  const { locale } = storedParams;
  const t = await getTranslations({ locale });

  // Generate Organization structured data with complete company details
  const organizationStructuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Hirivo",
    legalName: "Hirivo",
    url: APP_CONSTANTS.MAIN_URL,
    logo: `${APP_CONSTANTS.MAIN_URL}/images/hirivo_og.svg`,
    contactPoint: {
      "@type": "ContactPoint",
      email: "hello@hirivo.com",
      contactType: "Customer Service",
      availableLanguage: ["English", "German", "Arabic"],
    },
  };

  return (
    <>
      {/* Organization Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationStructuredData),
        }}
      />
      <Container sx={{ pt: 4, pb: 4 }}>
        <Typography variant="h4" component="h1" color="primary" gutterBottom>
          {t("PAGES.IMPRINT.TITLE")}
        </Typography>

        <Box sx={{ my: 6 }}>
          <Typography variant="h5" component="h2" gutterBottom>
            {t("PAGES.IMPRINT.INFORMATION.TITLE")}
          </Typography>
          <Typography variant="body1" pl={3}>
            Hirivo
          </Typography>
        </Box>

        <Box sx={{ my: 6 }}>
          <Typography variant="h5" component="h2" gutterBottom>
            {t("PAGES.IMPRINT.CONTACT.TITLE")}
          </Typography>
          <Typography variant="body1" pl={3}>
            {t("PAGES.IMPRINT.CONTACT.EMAIL")}{" "}
            <Link href="mailto:hello@hirivo.com">hello@hirivo.com</Link>
          </Typography>
        </Box>

        <Box sx={{ my: 6 }}>
          <Typography variant="h5" component="h2" gutterBottom>
            {t("PAGES.IMPRINT.RESPONSIBLE.TITLE")}
          </Typography>
          <Typography variant="body1" pl={3}>
            {t("PAGES.IMPRINT.RESPONSIBLE.COMPANY_NAME")}
          </Typography>
        </Box>
      </Container>
    </>
  );
};

export default ImprintPage;
