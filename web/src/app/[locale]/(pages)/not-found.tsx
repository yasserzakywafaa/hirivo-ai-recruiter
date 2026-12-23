import type { Metadata } from "next";
import NotFoundContent from "./NotFoundContent";
import { getTranslations } from "next-intl/server";

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getTranslations("PAGES.NOT_FOUND");
  return { title: t("TITLE"), robots: { index: false } };
};

const NotFoundPage = () => <NotFoundContent />;

export default NotFoundPage;
