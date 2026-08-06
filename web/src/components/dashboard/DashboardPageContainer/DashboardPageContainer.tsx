"use client";

import "./DashboardPageContainer.scss";

import { Box, Container, ContainerTypeMap, Stack } from "@mui/material";
import { CSSProperties, useEffect, useState } from "react";
import { darkBackground, white } from "@/src/lib/application/shared/themes";

import APP_CONSTANTS from "@/src/lib/application/shared/app_constants";
import CookiePolicy from "../../shared/CookiePolicy/CookiePolicy";
import DashboardAppNavbar from "../DashboardAppNavbar";
import Header from "../Header";
import { Notification } from "../../shared/Notification/Notification";
import { OverridableComponent } from "@mui/material/OverridableComponent";
import ScrollToTopButton from "../../shared/BackToTopButton/BackToTopButton";
import SideMenu from "../menu/SideMenu";
import classNames from "classnames";
import { scrollToTop } from "@/src/lib/utils/scrollTo";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useAuthGuard } from "@/src/lib/hooks";
import { usePathname } from "next/navigation";

export interface PageProps {
  id?: string;
  className?: string;
  style?: CSSProperties;
  children?: React.ReactNode;
  containerProps?: OverridableComponent<ContainerTypeMap<{}, "div">>;
}

const DashboardPageContainer = (params: PageProps) => {
  const { id, style, children, className = "", containerProps = {} } = params;
  const {
    store: {
      state: { isFetching, themeMode },
      setPreviousUrl,
    },
  } = useApplicationContext();
  const pathname = usePathname();
  const { isAuthChecking } = useAuthGuard();
  const [currentHash, setCurrentHash] = useState<string>("");

  const isPageLoading = isFetching || isAuthChecking;
  const pageClassNames = classNames({
    container: true,
    "dashboard-page-container": true,
    [className]: className,
  });

  useEffect(() => {
    // Update page color
    localStorage.setItem(
      APP_CONSTANTS.DESIGN.LOCAL_STORAGE_APP_THEME,
      themeMode
    );
    const themeColorMetaTag = document.getElementById("theme-color");
    themeColorMetaTag &&
      themeColorMetaTag.setAttribute(
        "content",
        themeMode === "dark" ? darkBackground : white
      );

    if (!window.location.hash) scrollToTop();

    return () => {
      setPreviousUrl(pathname);
    };
  }, [pathname, themeMode]);

  useEffect(() => {
    const updateCurrentHash = () => {
      setCurrentHash(window.location.hash);
    };
    updateCurrentHash();

    // Listen for hash changes
    window.addEventListener("hashchange", updateCurrentHash, false);

    // Cleanup listener on component unmount
    return () => {
      window.removeEventListener("hashchange", updateCurrentHash, false);
    };
  }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (currentHash) {
      const id = currentHash.replace("#", "");
      timer = setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
      return () => clearTimeout(timer);
    }

    return () => clearTimeout(timer);
  }, [currentHash]);

  useEffect(() => {
    // Prevent scrolling while page is loading
    const htmlNode = document.getElementsByTagName("html")[0];
    if (htmlNode) {
      if (isPageLoading) htmlNode.style.overflow = "hidden";
      else htmlNode.removeAttribute("style");
    }
  }, [isPageLoading]);

  return (
    <>
      <Container
        id={id}
        style={style}
        className={pageClassNames}
        {...containerProps}
        maxWidth="xl"
        sx={{ position: "relative" }}
      >
        <Notification />

        <ScrollToTopButton />

        <>
          <Box sx={{ display: "flex" }}>
            <SideMenu />

            <DashboardAppNavbar />

            <Box component="main" width="100%">
              <Stack
                spacing={2}
                sx={{
                  mx: 3,
                  pb: 5,
                  mt: { xs: 4, md: 0 },
                }}
              >
                <Header />

                {children}
              </Stack>
            </Box>
          </Box>
        </>

        <CookiePolicy />
      </Container>
    </>
  );
};

export default DashboardPageContainer;
