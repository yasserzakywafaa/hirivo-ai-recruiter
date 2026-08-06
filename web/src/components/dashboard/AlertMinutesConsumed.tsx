import { Alert, Button, Typography } from "@mui/material";

import routes from "@/src/lib/application/routes";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

export const AlertMinutesConsumed = () => {
  const t = useTranslations();
  const router = useRouter();

  const handleUpgradeSubscription = () => {
    router.push(routes.dashboard.billing.root);
  };

  return (
    <Alert
      severity="warning"
      sx={{
        gap: { xs: 0, sm: 2 },
        flexWrap: { xs: "wrap", sm: "nowrap" },
        alignItems: "center",
      }}
      action={
        <Button
          size="small"
          color="primary"
          variant="outlined"
          sx={{ textWrap: "nowrap" }}
          onClick={handleUpgradeSubscription}
        >
          {t("DASHBOARD.PAGES.JOBS.MINUTES_LIMIT_ALERT.UPGRADE_BUTTON")}
        </Button>
      }
    >
      <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
        {t("DASHBOARD.PAGES.JOBS.MINUTES_LIMIT_ALERT.TITLE")}
      </Typography>
      <Typography variant="body2">
        {t("DASHBOARD.PAGES.JOBS.MINUTES_LIMIT_ALERT.MESSAGE")}
      </Typography>
    </Alert>
  );
};
