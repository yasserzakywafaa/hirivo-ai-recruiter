import { Box, Button, Drawer, Stack, Typography } from "@mui/material";
import Logo, { LogoComponentEnum } from "../../Logo";
import { useLocale, useTranslations } from "next-intl";

import { Authentication } from "@/src/lib/application/store/state";
import LocaleSwitcher from "../../LocaleSwitcher";
import { MenuOutlined } from "@mui/icons-material";
import { PagesMatch } from "../ApplicationBar";
import { primaryColor } from "@/src/lib/application/shared/themes";
import routes from "@/src/lib/application/routes";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";
import { withLocale } from "@/src/lib/utils/url";

interface ApplicationBarMobileViewParams {
  auth: Authentication;
  isDrawerOpen: boolean;
  pagesMatch: PagesMatch;
  isScrolledFromTop: boolean;
  // hideLocaleSwitcher: boolean;
  handleSetDrawer: (newState: boolean) => () => void;
  handleOnMenuItemClick: (
    sectionId: string,
  ) => (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
}

const ApplicationBarMobileView = (props: ApplicationBarMobileViewParams) => {
  const {
    auth,
    pagesMatch,
    isDrawerOpen,
    // hideLocaleSwitcher,
    handleSetDrawer,
    handleOnMenuItemClick,
  } = props;
  const { isDesktop, isTablet, isMobile } = useDeviceSize();
  const t = useTranslations();
  const locale = useLocale();

  return (
    <>
      {/* Mobile */}
      {(isTablet || isMobile) && !isDesktop && (
        <Box
          display="flex"
          component="div"
          flexDirection="row"
          flexWrap="wrap"
          justifyContent="space-between"
          alignItems="center"
          width="100%"
        >
          {isMobile ? (
            <Logo
              variant="small"
              component={LogoComponentEnum.ANCHOR}
              style={{ maxWidth: "40px", margin: "unset" }}
            />
          ) : (
            <Logo component={LogoComponentEnum.ANCHOR} />
          )}

          <Stack direction="row" flexWrap="wrap" spacing={0} useFlexGap>
            {auth.user ? (
              <Button
                size="small"
                color="secondary"
                LinkComponent="a"
                variant="contained"
                className={`menu-item`}
                sx={{ color: "var(--primary-color)" }}
                href={withLocale(routes.dashboard.root, locale)}
                onClick={handleOnMenuItemClick("dashboard")}
              >
                <Typography>{t("APP_BAR.MY_DASHBOARD")}</Typography>
              </Button>
            ) : (
              <Button
                size="small"
                color="secondary"
                variant="contained"
                className={`menu-item`}
                LinkComponent="a"
                sx={{
                  color: "var(--primary-color)",
                  padding: "0.25rem 0.5rem",
                }}
                href={withLocale(routes.auth.register, locale)}
                onClick={handleOnMenuItemClick("register")}
              >
                <Typography variant="body2">
                  {t("APP_BAR.START_FOR_FREE")}
                </Typography>
              </Button>
            )}

            <LocaleSwitcher />
          </Stack>

          <Button
            variant="text"
            color="primary"
            aria-label="menu"
            onClick={handleSetDrawer(true)}
            sx={{
              minWidth: "30px",
              p: "4px",
            }}
          >
            <MenuOutlined fontSize="medium" />
          </Button>

          <Drawer
            anchor="right"
            open={isDrawerOpen}
            onClose={handleSetDrawer(false)}
          >
            <Box
              role="menu"
              sx={{
                p: 1,
                pt: 2,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                flexGrow: 1,
                minWidth: "50dvw",
                backgroundColor: "background.paper",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                }}
              >
                <Button
                  size="large"
                  color="primary"
                  variant="text"
                  className={`menu-item`}
                  LinkComponent="a"
                  href={withLocale(routes.product, locale)}
                  onClick={handleOnMenuItemClick("product")}
                >
                  <Typography
                    variant="h6"
                    color={
                      pagesMatch.isProductPage ? primaryColor : "text.primary"
                    }
                  >
                    {t("APP_BAR.PRODUCT")}
                  </Typography>
                </Button>

                <Button
                  size="large"
                  color="primary"
                  variant="text"
                  className={`menu-item`}
                  LinkComponent="a"
                  href={withLocale(routes.pricing, locale)}
                  onClick={handleOnMenuItemClick("pricing")}
                >
                  <Typography
                    variant="h6"
                    color={
                      pagesMatch.isPricingPage ? primaryColor : "text.primary"
                    }
                  >
                    {t("APP_BAR.PRICING")}
                  </Typography>
                </Button>

                <Button
                  size="large"
                  color="primary"
                  variant="text"
                  className={`menu-item`}
                  LinkComponent="a"
                  href={withLocale(routes.auth.login, locale)}
                  onClick={handleOnMenuItemClick("login")}
                >
                  <Typography
                    variant="h6"
                    color={
                      pagesMatch.isLoginPage ? primaryColor : "text.primary"
                    }
                  >
                    {t("APP_BAR.LOGIN")}
                  </Typography>
                </Button>

                <Button
                  size="large"
                  color="primary"
                  variant="text"
                  className={`menu-item`}
                  LinkComponent="a"
                  href={withLocale(routes.auth.register, locale)}
                  onClick={handleOnMenuItemClick("register")}
                >
                  <Typography
                    variant="h6"
                    color={
                      pagesMatch.isRegisterPage ? primaryColor : "text.primary"
                    }
                  >
                    {t("APP_BAR.START_FOR_FREE")}
                  </Typography>
                </Button>
              </Box>
            </Box>
          </Drawer>
        </Box>
      )}
    </>
  );
};

export default ApplicationBarMobileView;
