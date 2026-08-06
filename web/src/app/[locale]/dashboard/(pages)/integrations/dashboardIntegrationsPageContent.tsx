import EmailIntegration from "@/src/components/dashboard/EmailIntegration/EmailIntegration";
import { Typography } from "@mui/material";
import { getTranslations } from "next-intl/server";

const DashboardIntegrationsPageContent = async () => {
  const t = await getTranslations();
  return (
    <>
      <Typography variant="h3" component="h1" color="primary" gutterBottom>
        {t("DASHBOARD.PAGES.INTEGRATIONS.TITLE")}
      </Typography>

      <EmailIntegration />
    </>
  );
};

export default DashboardIntegrationsPageContent;
