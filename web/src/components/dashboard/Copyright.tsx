import * as React from "react";

import { useLocale, useTranslations } from "next-intl";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { withLocale } from "@/src/lib/utils/url";

export default function Copyright(props: any) {
  const locale = useLocale();
  const t = useTranslations();

  return (
    <Typography
      variant="body2"
      align="center"
      {...props}
      sx={[
        {
          color: "text.secondary",
        },
        ...(Array.isArray(props.sx) ? props.sx : [props.sx]),
      ]}
    >
      {`${t("DASHBOARD.COPYRIGHT")} © `}
      <Link color="inherit" href={withLocale(APP_CONSTANTS.APP_URL, locale)}>
        {t("COMPANY_NAME")}
      </Link>{" "}
      {new Date().getFullYear()}
      {"."}
    </Typography>
  );
}
