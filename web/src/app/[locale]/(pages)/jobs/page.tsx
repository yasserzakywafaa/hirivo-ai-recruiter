import { getTranslations } from "next-intl/server";

const JobsPage = async () => {
  const t = await getTranslations();

  return <div>{t("PAGES.JOBS.TITLE")}</div>;
};

export default JobsPage;
