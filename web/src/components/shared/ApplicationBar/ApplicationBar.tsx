"use client";

import { AppBar, Container, Toolbar } from "@mui/material";
import { usePathname, useRouter } from "next/navigation";

import ApplicationBarDesktopView from "./features/ApplicationBarDesktopView";
import ApplicationBarMobileView from "./features/ApplicationBarMobileView";
import GlassPanel from "../visuals/GlassPanel";
import { localSecondaryFont } from "@/src/lib/utils/fonts";
import routes from "@/src/lib/application/routes";
import { scrollToSection } from "@/src/lib/utils/scrollTo";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useAppResolvedThemeMode } from "@/src/lib/hooks/useAppResolvedThemeMode";
import useDetectScroll from "@/src/lib/hooks/useDetectScroll";
import { useState } from "react";

export interface PagesMatch {
  isFeaturesPage: boolean;
  isBookDiscoveryCallPage: boolean;
  isMyProfilePage: boolean;
  isUnauthorized: boolean;
  isPrivacyPolicy: boolean;
  isTermsOfService: boolean;
  isDemoPage: boolean;
  isMyDashboardPage: boolean;
  isLoginPage: boolean;
  isRegisterPage: boolean;
  isPricingPage: boolean;
  isProductPage: boolean;
}

const ApplicationBar = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { isScrolledFromTop } = useDetectScroll();

  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();
  const resolvedThemeMode = useAppResolvedThemeMode();

  const isAppBarVisible = true;
  const pagesMatch: PagesMatch = {
    isFeaturesPage: pathname === routes.features,
    isBookDiscoveryCallPage: pathname === routes.external.contact,
    isDemoPage: pathname === routes.tryDemo,
    isMyProfilePage:
      pathname.includes(routes.dashboard.profile) ||
      pathname.includes("/my-profile/"),
    isUnauthorized: pathname === routes.unauthorized,
    isPrivacyPolicy: pathname === routes.privacyPolicy,
    isTermsOfService: pathname === routes.termsAndConditions,
    isMyDashboardPage: pathname === routes.dashboard.root,
    isLoginPage: pathname.includes(routes.auth.login),
    isRegisterPage: pathname.includes(routes.auth.register),
    isPricingPage: pathname.includes(routes.pricing),
    isProductPage: pathname.includes(routes.product),
  };

  const handleSetDrawer = (isOpen: boolean) => () => {
    setIsDrawerOpen(isOpen);
  };

  const handleOnMenuItemClick =
    (sectionId: string) =>
    (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
      event.preventDefault();

      switch (sectionId) {
        case "book-discover-call":
          router.push(routes.bookDiscoveryCall);
          break;
        case "contact":
          router.push(routes.external.contact);
          break;
        case "demo":
          router.push(routes.tryDemo);
          break;
        case "register":
          if (!pagesMatch.isRegisterPage) {
            router.push(routes.auth.register);
          }
          break;
        case "login":
          if (!pagesMatch.isLoginPage) {
            router.push(routes.auth.login);
          }
          break;
        case "dashboard":
          router.push(routes.dashboard.root);
          break;
        case "pricing":
          router.push(routes.pricing);
          break;
        case "product":
          router.push(routes.product);
          break;

        default:
          scrollToSection(sectionId);
      }
      setIsDrawerOpen(false);
    };

  return (
    <>
      {isAppBarVisible && (
        <AppBar
          position="fixed"
          elevation={0}
          className={`header ${localSecondaryFont.variable}`}
          sx={{
            px: { xs: 0 },
            minHeight: 80,
            border: "none",
            boxShadow: "none",
            bgcolor: "transparent",
            backgroundImage: "none",
            pt: { xs: 1, sm: 1.5 },
          }}
        >
          <Container
            maxWidth="lg"
            className="application-bar-container"
            sx={{ margin: "auto" }}
          >
            <GlassPanel
              radius={999}
              tone={resolvedThemeMode === "light" ? "light" : "dark"}
              sx={{ px: { xs: 1.5, sm: 2.5 } }}
            >
              <Toolbar
                variant="regular"
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexShrink: 0,
                  minHeight: { xs: 56, sm: 64 },
                  maxHeight: 64,
                  px: { xs: 0 },
                  width: "100%",
                }}
              >
                <ApplicationBarDesktopView
                  auth={auth}
                  pagesMatch={pagesMatch}
                  handleOnMenuItemClick={handleOnMenuItemClick}
                />

                <ApplicationBarMobileView
                  auth={auth}
                  pagesMatch={pagesMatch}
                  isDrawerOpen={isDrawerOpen}
                  isScrolledFromTop={isScrolledFromTop}
                  handleSetDrawer={handleSetDrawer}
                  handleOnMenuItemClick={handleOnMenuItemClick}
                />
              </Toolbar>
            </GlassPanel>
          </Container>
        </AppBar>
      )}
    </>
  );
};

export default ApplicationBar;
