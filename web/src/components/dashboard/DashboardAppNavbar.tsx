import * as React from "react";

import Logo, { LogoComponentEnum } from "@/src/components/shared/Logo";

import AppBar from "@mui/material/AppBar";
import MenuButton from "./MenuButton";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import { PricingModal } from "../Modals/PricingModal/PricingModal";
import SideMenuMobile from "./menu/SideMenuMobile";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { usePricingModalContext } from "../Modals/PricingModal/store/Provider";

const DashboardAppNavbar = () => {
  const [open, setOpen] = React.useState(false);
  const {
    store: {
      state: { themeMode },
    },
  } = useApplicationContext();

  const {
    store: {
      state: { isVisible: isPricingModalVisible },
    },
  } = usePricingModalContext();

  const toggleDrawer = (newOpen: boolean) => () => {
    setOpen(newOpen);
  };

  return (
    <>
      <AppBar
        position="fixed"
        sx={{
          display: { xs: "auto", md: "none" },
          boxShadow: 0,
          bgcolor: "background.paper",
          backgroundImage: "none",
          borderBottom: "1px solid",
          borderColor: "divider",
          top: "var(--template-frame-height, 0px)",
        }}
      >
        <Toolbar variant="regular">
          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              flexGrow: 1,
              width: "100%",
              gap: 1,
            }}
          >
            <Stack
              direction="row"
              spacing={1}
              sx={{ justifyContent: "center", gap: 1 }}
            >
              <Logo
                variant="small"
                component={LogoComponentEnum.ANCHOR}
                style={{
                  maxWidth: "40px",
                }}
              />
            </Stack>

            <MenuButton
              aria-label="menu"
              sx={{
                color:
                  themeMode === "light"
                    ? "var(--black-color)"
                    : "var(--white-color)",
              }}
              onClick={toggleDrawer(true)}
            >
              <MenuRoundedIcon />
            </MenuButton>

            <SideMenuMobile open={open} toggleDrawer={toggleDrawer} />
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Modals */}
      {isPricingModalVisible && <PricingModal />}
    </>
  );
};

export default DashboardAppNavbar;
