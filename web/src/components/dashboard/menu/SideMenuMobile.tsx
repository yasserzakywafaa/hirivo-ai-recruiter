import * as React from "react";

import { Box, Typography } from "@mui/material";
import Drawer, { drawerClasses } from "@mui/material/Drawer";

import MenuContent from "./MenuContent";
import SettingsMenuButton from "../../shared/SettingsMenuButton";
import Stack from "@mui/material/Stack";
import { User } from "@/src/lib/types/user";
import UserAccountMenuButton from "../../shared/ApplicationBar/features/UserAccountButton";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useTranslations } from "next-intl";

interface SideMenuMobileProps {
  open: boolean | undefined;
  toggleDrawer: (newOpen: boolean) => () => void;
}

const SideMenuMobile = ({ open, toggleDrawer }: SideMenuMobileProps) => {
  const t = useTranslations();
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={toggleDrawer(false)}
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        [`& .${drawerClasses.paper}`]: {
          backgroundImage: "none",
          backgroundColor: "background.paper",
        },
      }}
    >
      <Stack
        sx={{
          maxWidth: "70dvw",
          height: "100%",
          justifyContent: "space-between",
        }}
      >
        <MenuContent />

        <Box sx={{ px: 2, pb: 2 }}>
          {auth.user && (
            <Box sx={{ py: 1 }}>
              <UserAccountMenuButton
                user={auth.user as User}
                isMyProfilePage
              />
            </Box>
          )}

          <Box sx={{ py: 1 }}>
            <SettingsMenuButton>
              <Typography variant="h6" sx={{ ml: 1 }}>
                {t("SETTINGS.MENU")}
              </Typography>
            </SettingsMenuButton>
          </Box>
        </Box>
      </Stack>
    </Drawer>
  );
};

export default SideMenuMobile;
