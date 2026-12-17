import { Metadata, ResolvingMetadata } from "next";
import { localPrimaryFont, localSecondaryFont } from "../lib/utils/fonts";

import APP_CONSTANTS from "../lib/application/shared/app_constants";
import { Analytics } from "@yasserzakywafaa/client-core/web/analytics";
import { LocaleCodeEnum } from "../lib/types/locales";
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


      <body
        className={`${localPrimaryFont.variable} ${localSecondaryFont.variable}  antialiased`}
      >

        {/* GA4 + Consent Mode v2 (client-core): real visitors on the production host only. The only Google tag: no GTM, so nothing is counted twice. */}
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
