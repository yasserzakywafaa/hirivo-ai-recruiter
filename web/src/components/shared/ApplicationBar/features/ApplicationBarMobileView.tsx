import { Box, Button, Drawer, Typography } from "@mui/material";
import Logo, { LogoComponentEnum } from "../../Logo";
import { useLocale, useTranslations } from "next-intl";

import { Authentication } from "@/src/lib/application/store/state";
import { MenuOutlined } from "@mui/icons-material";
import { PagesMatch } from "../ApplicationBar";
import { primaryColor } from "@/src/lib/application/shared/themes";
import routes from "@/src/lib/application/routes";
import SettingsMenuButton from "../../SettingsMenuButton";
import { User } from "@/src/lib/types/user";
import UserAccountMenuButton from "./UserAccountButton";
import useDeviceSize from "@/src/lib/hooks/useDeviceSize";
import { withLocale } from "@/src/lib/utils/url";

interface ApplicationBarMobileViewParams {
  auth: Authentication;
  isDrawerOpen: boolean;
  pagesMatch: PagesMatch;
  isScrolledFromTop: boolean;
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
    handleSetDrawer,
    handleOnMenuItemClick,
  } = props;
  const { isDesktop, isTablet, isMobile } = useDeviceSize();
  const t = useTranslations();
  const locale = useLocale();

  return (
    <>
      {(isTablet || isMobile) && !isDesktop && (
        <>
          <Box
            display="flex"
            component="div"
            flexDirection="row"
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

            <Button
              variant="outlined"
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
          </Box>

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
                minHeight: "100%",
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
                  className="menu-item"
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
                  className="menu-item"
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
              </Box>

              <Box sx={{ mb: 2 }}>
                {auth.isAuthenticated && auth.user ? (
                  <Box sx={{ px: 2, py: 1 }}>
                    <UserAccountMenuButton
                      user={auth.user as User}
                      isMyProfilePage={pagesMatch.isMyProfilePage}
                      isDashboardPage={pagesMatch.isMyDashboardPage}
                    />
                  </Box>
                ) : (
                  <>
                    <Button
                      size="large"
                      color="primary"
                      variant="text"
                      className="menu-item"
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
                      className="menu-item"
                      LinkComponent="a"
                      href={withLocale(routes.auth.register, locale)}
                      onClick={handleOnMenuItemClick("register")}
                    >
                      <Typography
                        variant="h6"
                        color={
                          pagesMatch.isRegisterPage
                            ? primaryColor
                            : "text.primary"
                        }
                      >
                        {t("APP_BAR.START_FOR_FREE")}
                      </Typography>
                    </Button>
                  </>
                )}

                <Box sx={{ px: 2, py: 1 }}>
                  <SettingsMenuButton>
                    <Typography variant="h6" sx={{ ml: 1 }}>
                      {t("SETTINGS.MENU")}
                    </Typography>
                  </SettingsMenuButton>
                </Box>
              </Box>
            </Box>
          </Drawer>
        </>
      )}
    </>
  );
};

export default ApplicationBarMobileView;
