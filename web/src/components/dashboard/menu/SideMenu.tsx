import * as React from "react";

import Logo, { LogoComponentEnum } from "../../shared/Logo";
import MuiDrawer, { drawerClasses } from "@mui/material/Drawer";

import Box from "@mui/material/Box";
import MenuContent from "./MenuContent";
import SettingsMenuButton from "../../shared/SettingsMenuButton";
import Stack from "@mui/material/Stack";
import { User } from "@/src/lib/types/user";
import UserAccountMenuButton from "../../shared/ApplicationBar/features/UserAccountButton";
import { styled } from "@mui/material/styles";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import useLocalDirection from "@/src/lib/hooks/useLocalDirection";

const drawerWidth = 240;

const Drawer = styled(MuiDrawer)({
  width: drawerWidth,
  flexShrink: 0,
  boxSizing: "border-box",
  mt: 10,
  [`& .${drawerClasses.paper}`]: {
    width: drawerWidth,
    boxSizing: "border-box",
  },
});

const SideMenu = () => {
  const hasRTL = useLocalDirection();
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();

  return (
    <Drawer
      variant="permanent"
      sx={{
        display: { xs: "none", md: "block" },
        [`& .${drawerClasses.paper}`]: {
          backgroundColor: "background.paper",
          right: hasRTL ? 0 : "auto",
          left: hasRTL ? "auto" : 0,
          borderRight: hasRTL ? "none" : "1px solid #CCCCCC",
          borderLeft: hasRTL ? "1px solid #CCCCCC" : "none",
        },
      }}
    >
      <Box mt={4} mb={1} mx={1.4}>
        <Logo component={LogoComponentEnum.ANCHOR} />
      </Box>

      <Box
        sx={{
          overflow: "auto",
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <MenuContent />
      </Box>

      <Stack
        direction="row"
        sx={{
          p: 2,
          gap: 1,
          alignItems: "center",
          borderTop: "1px solid",
          borderColor: "divider",
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <UserAccountMenuButton user={auth.user as User} />
        </Box>

        <SettingsMenuButton />
      </Stack>
    </Drawer>
  );
};

export default SideMenu;
