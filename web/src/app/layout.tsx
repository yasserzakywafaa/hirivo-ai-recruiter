import { Metadata, ResolvingMetadata } from "next";
import { localPrimaryFont, localSecondaryFont } from "../lib/utils/fonts";

import APP_CONSTANTS from "../lib/application/shared/app_constants";
import { Analytics } from "@yasserzakywafaa/client-core/web/analytics";
import { LocaleCodeEnum } from "../lib/types/locales";
import Script from "next/script";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { toMetadataBase } from "../lib/utils/url";

export type RootLayoutProps = {
  children: React.ReactNode;
};

type tParams = Promise<{ locale: LocaleCodeEnum }>;

/** Production hostnames GA may load on (from the app URL, with and without www). */
const GA4_HOSTS = (() => {
  try {
    const host = new URL(APP_CONSTANTS.URL ?? "").hostname.replace(/^www\./, "");
    return host ? [host, `www.${host}`] : [];
  } catch {
    return [];
  }
})();

export const generateStaticParams = async () => {
  return Object.values(LocaleCodeEnum).map((locale) => ({
    locale: locale.toLowerCase(),
  }));
};

export const generateMetadata = async (
  { params }: { params: tParams },
  parent: ResolvingMetadata
): Promise<Metadata> => {
  const storedParams = await params;
  const { locale } = storedParams;
  const t = await getTranslations({ locale });
  const siteName = t("APP_NAME");
  const title = t("META_DATA.TITLE");
  const description = t("META_DATA.DESCRIPTION");
  const keywords = t("META_DATA.KEYWORDS");
  const url = `${APP_CONSTANTS.URL}/${locale}`;
  const images = [
    {
      url: `${APP_CONSTANTS.URL}/images/hirivo_og.svg`,
      width: 921,
      height: 219,
    },
  ];

  return {
    applicationName: siteName,
    title: {
      default: title,
      template: `%s | ${siteName}`,
    },
    description,
    keywords,
    metadataBase: toMetadataBase(APP_CONSTANTS.URL),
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
};

const RootLayout = async (props: Readonly<RootLayoutProps>) => {
  const { children } = props;
  const cookieStore = await cookies();
  const locale =
    cookieStore.get(APP_CONSTANTS.COOKIES.COOKIE_NEXT_LOCALE)?.value ||
    LocaleCodeEnum.ENGLISH;

  return (
    <html lang={locale} dir={locale === LocaleCodeEnum.ARABIC ? "rtl" : "ltr"}>

      {/* Google Tag Manager - Script - Production Only */}
      {APP_CONSTANTS.IS_PROD && APP_CONSTANTS.GOOGLE_TAG_MANAGER_ID && (
        <Script
          id="gtm-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${APP_CONSTANTS.GOOGLE_TAG_MANAGER_ID}');
          `,
          }}
        />
      )}
      {/* End Google Tag Manager */}

      <body
        className={`${localPrimaryFont.variable} ${localSecondaryFont.variable}  antialiased`}
      >
        {/* Google Tag Manager (noscript) - Production Only */}
        {APP_CONSTANTS.IS_PROD && APP_CONSTANTS.GOOGLE_TAG_MANAGER_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${APP_CONSTANTS.GOOGLE_TAG_MANAGER_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            ></iframe>
          </noscript>
        )}
        {/* End Google Tag Manager (noscript) */}

        {/* GA4: real visitors on the production host only (no bots, headless browsers or team browsers). */}
        <Analytics
          measurementId={APP_CONSTANTS.GOOGLE_ANALYTICS_ID}
          enabled={APP_CONSTANTS.IS_PROD}
          allowedHosts={GA4_HOSTS}
        />

        {children}
      </body>
    </html>
  );
};

export default RootLayout;
