"use client";

import { Link } from "@/src/i18n/navigation";
import { NotFound } from "@yasserzakywafaa/client-core/web/errors";
import { brandGradient } from "@/src/lib/application/shared/themes";
import routes from "@/src/lib/application/routes";
import { useTranslations } from "next-intl";

/** client-core's 404 page in the Hirivo style: display font, gradient "404" and the theme's rounded button. */
const NotFoundContent = () => {
  const t = useTranslations("PAGES.NOT_FOUND");

  return (
    <NotFound
      text={{ title: t("TITLE"), body: t("BODY"), home: t("HOME") }}
      layout="split"
      buttonLook="theme"
      slotProps={{
        kicker: {
          sx: {
            alignSelf: "flex-start",
            background: brandGradient,
            backgroundClip: "text",
            color: "transparent",
          },
        },
        homeButton: { component: Link, href: routes.features, size: "large" },
      }}
    />
  );
};

export default NotFoundContent;
