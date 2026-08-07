import { Box, Button, Stack } from "@mui/material";
import Logo, { LogoComponentEnum } from "../../Logo";
import { useLocale, useTranslations } from "next-intl";

import { Authentication } from "@/src/lib/application/store/state";
import { PagesMatch } from "../ApplicationBar";
import routes from "@/src/lib/application/routes";
import SettingsMenuButton from "../../SettingsMenuButton";
import { User } from "@/src/lib/types/user";
import UserAccountMenuButton from "./UserAccountButton";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";
import { withLocale } from "@/src/lib/utils/url";

interface ApplicationBarDesktopViewParams {
  auth: Authentication;
  handleOnMenuItemClick: (
    sectionId: string,
  ) => (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
  pagesMatch: PagesMatch;
}

const ApplicationBarDesktopView = (props: ApplicationBarDesktopViewParams) => {
  const t = useTranslations();
  const { isTablet } = useDeviceSize();
  const locale = useLocale();

  const { auth, handleOnMenuItemClick, pagesMatch } = props;

  return (
    <>
      {!isTablet && (
        <>
          <Box
            role="menu"
            className="rar-app-bar-buttons-wrapper"
            sx={{
              display: { xs: "none", md: "flex" },
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Logo
              component={LogoComponentEnum.ANCHOR}
              style={{
                maxWidth: "160px",
              }}
            />

            <Stack direction="row" mx={4}>
              <Button
                size="large"
                variant="text"
                sx={{
                  fontSize: "1.1rem",
                  color: pagesMatch.isProductPage
                    ? "primary.main"
                    : "text.primary",
                  fontWeight: "500",
                  "&:hover": {
                    color: "primary.main",
                    backgroundColor: "transparent",
                  },
                }}
                href={withLocale(routes.product, locale)}
                onClick={handleOnMenuItemClick("product")}
              >
                {t("APP_BAR.PRODUCT")}
              </Button>

              <Button
                size="large"
                variant="text"
                sx={{
                  fontSize: "1.1rem",
                  color: pagesMatch.isPricingPage
                    ? "primary.main"
                    : "text.primary",
                  fontWeight: "500",
                  "&:hover": {
                    color: "primary.main",
                    backgroundColor: "transparent",
                  },
                }}
                href={withLocale(routes.pricing, locale)}
                onClick={handleOnMenuItemClick("pricing")}
              >
                {t("APP_BAR.PRICING")}
              </Button>
            </Stack>
          </Box>

          <Box
            sx={{
              gap: 2,
              alignItems: "center",
              display: { xs: "none", md: "flex" },
            }}
          >
            {auth.isAuthenticated && auth.user ? (
              <UserAccountMenuButton
                user={auth.user as User}
                isMyProfilePage={pagesMatch.isMyProfilePage}
                isDashboardPage={pagesMatch.isMyDashboardPage}
              />
            ) : (
              <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                <Button
                  size="large"
                  variant="text"
                  sx={{
                    color: pagesMatch.isLoginPage ? "primary.main" : "text.primary",
                    fontWeight: 500,
                  }}
                  href={withLocale(routes.auth.login, locale)}
                  onClick={handleOnMenuItemClick("login")}
                >
                  {t("APP_BAR.LOGIN")}
                </Button>

                <Button
                  size="large"
                  variant="contained"
                  color="primary"
                  sx={{
                    color: "primary.contrastText",
                    fontWeight: 600,
                  }}
                  href={withLocale(routes.auth.register, locale)}
                  onClick={handleOnMenuItemClick("register")}
                >
                  {t("APP_BAR.START_FOR_FREE")}
                </Button>
              </Box>
            )}

            <SettingsMenuButton />
          </Box>
        </>
      )}
    </>
  );
};

export default ApplicationBarDesktopView;
