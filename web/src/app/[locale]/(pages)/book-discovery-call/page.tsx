import { Box, Container, Grid, Stack, Typography } from "@mui/material";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import ContactForm from "./features/ContactForm";
import { DoneAll } from "@mui/icons-material";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import routes from "@/src/lib/application/routes";

type tParams = Promise<{ locale: LocaleCodeEnum }>;

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ locale: LocaleCodeEnum }>;
}): Promise<Metadata> => {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  const siteName = t("APP_NAME");
  const title = t("BOOK_DISCOVERY_CALL.META_DATA.TITLE");
  const description = t("BOOK_DISCOVERY_CALL.META_DATA.DESCRIPTION");
  const keywords = t("BOOK_DISCOVERY_CALL.META_DATA.KEYWORDS");
  const url = `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.bookDiscoveryCall}`;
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
        [LocaleCodeEnum.ENGLISH]: `${APP_CONSTANTS.MAIN_URL}/en${routes.bookDiscoveryCall}`,
        [LocaleCodeEnum.GERMAN]: `${APP_CONSTANTS.MAIN_URL}/de${routes.bookDiscoveryCall}`,
        [LocaleCodeEnum.ARABIC]: `${APP_CONSTANTS.MAIN_URL}/ar${routes.bookDiscoveryCall}`,
      },
    },
    robots: {
      index: true,
      follow: true,
    },
  };
};

const BookDiscoveryCallPage = async ({ params }: { params: tParams }) => {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  const features = [
    {
      title: t("BOOK_DISCOVERY_CALL.FEATURES.ITEMS.ITEM_1.TITLE"),
      description: t("BOOK_DISCOVERY_CALL.FEATURES.ITEMS.ITEM_1.DESCRIPTION"),
    },
    {
      title: t("BOOK_DISCOVERY_CALL.FEATURES.ITEMS.ITEM_2.TITLE"),
      description: t("BOOK_DISCOVERY_CALL.FEATURES.ITEMS.ITEM_2.DESCRIPTION"),
    },
    {
      title: t("BOOK_DISCOVERY_CALL.FEATURES.ITEMS.ITEM_3.TITLE"),
      description: t("BOOK_DISCOVERY_CALL.FEATURES.ITEMS.ITEM_3.DESCRIPTION"),
    },
  ];

  // Generate ContactPage structured data
  const contactPageStructuredData = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: t("BOOK_DISCOVERY_CALL.TITLE"),
    description: t("BOOK_DISCOVERY_CALL.META_DATA.DESCRIPTION"),
    url: `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.bookDiscoveryCall}`,
    mainEntity: {
      "@type": "Organization",
      name: t("APP_NAME"),
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "Sales",
        email: "hello@hirivo.com",
        availableLanguage: ["English", "German", "Arabic"],
      },
    },
  };

  // Generate Service structured data for Discovery Call
  const serviceStructuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: t("BOOK_DISCOVERY_CALL.TITLE"),
    description: t("BOOK_DISCOVERY_CALL.SUB_TITLE"),
    provider: {
      "@type": "Organization",
      name: t("APP_NAME"),
      url: APP_CONSTANTS.MAIN_URL,
      logo: `${APP_CONSTANTS.MAIN_URL}/images/hirivo_og.svg`,
    },
    areaServed: "Worldwide",
    serviceType: "Consultation",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.bookDiscoveryCall}`,
    },
  };

  return (
    <>
      {/* ContactPage Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(contactPageStructuredData),
        }}
      />
      {/* Service Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(serviceStructuredData),
        }}
      />
      <Container sx={{ pt: 4, pb: 4 }}>
        <Typography variant="h4" component="h2" fontWeight={700} gutterBottom>
          {t("BOOK_DISCOVERY_CALL.TITLE")}
        </Typography>
        <Grid
          container
          spacing={4}
          flexDirection={{
            xs: "column-reverse",
            sm: "column-reverse",
            md: "row",
          }}
          alignItems={{
            md: "flex-start",
          }}
        >
          {/* Left Section */}
          <Grid
            size={{ xs: 12, md: 6 }}
            sx={{
              borderRight: { md: "1px solid #e0e0e0" },
              p: { xs: 3, md: 5 },
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Typography variant="body1" color="text.secondary" mb={3}>
                {t("BOOK_DISCOVERY_CALL.SUB_TITLE")}
              </Typography>
              <Stack spacing={2} mb={4}>
                {features.map((feature) => (
                  <Box
                    key={feature.title}
                    display="flex"
                    alignItems="flex-start"
                  >
                    <DoneAll color="primary" sx={{ mt: "3px", mr: 1 }} />
                    <Box>
                      <Typography variant="subtitle1" fontWeight={600}>
                        {feature.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {feature.description}
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Stack>
            </Box>
          </Grid>

          {/* Right Section */}
          <Grid
            size={{ xs: 12, md: 6 }}
            sx={{
              p: { xs: 3, md: 5 },
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#fff",
            }}
          >
            <Box width="100%" maxWidth={800}>
              <ContactForm />
            </Box>
          </Grid>
        </Grid>
      </Container>
    </>
  );
};

export default BookDiscoveryCallPage;
