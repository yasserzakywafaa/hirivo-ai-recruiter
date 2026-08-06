import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import { Container } from "@mui/material";
import { LocaleCodeEnum } from "@/src/lib/types/locales";
import LoginForm from "@/src/components/shared/LoginForm/LoginForm";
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
  const title = t("AUTH.LOGIN_META_DATA.TITLE");
  const description = t("AUTH.LOGIN_META_DATA.DESCRIPTION");
  const keywords = t("AUTH.LOGIN_META_DATA.KEYWORDS");
  const url = `${APP_CONSTANTS.MAIN_URL}/${locale}${routes.auth.login}`;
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
        [LocaleCodeEnum.ENGLISH]: `${APP_CONSTANTS.MAIN_URL}/en${routes.auth.login}`,
        [LocaleCodeEnum.GERMAN]: `${APP_CONSTANTS.MAIN_URL}/de${routes.auth.login}`,
        [LocaleCodeEnum.ARABIC]: `${APP_CONSTANTS.MAIN_URL}/ar${routes.auth.login}`,
      },
    },
    robots: {
      index: true,
      follow: true,
    },
  };
};

const LoginPage = async () => {
  return (
    <Container maxWidth="sm" sx={{ mt: 10 }}>
      <LoginForm />
    </Container>
  );
};

export default LoginPage;
