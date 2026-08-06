import * as React from "react";

import Drawer, { drawerClasses } from "@mui/material/Drawer";

import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import MenuContent from "./MenuContent";
import Stack from "@mui/material/Stack";
import { User } from "@/src/lib/types/user";
import UserAccountMenuButton from "../../shared/ApplicationBar/features/UserAccountButton";
import routes from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

interface SideMenuMobileProps {
  open: boolean | undefined;
  toggleDrawer: (newOpen: boolean) => () => void;
}

const SideMenuMobile = ({ open, toggleDrawer }: SideMenuMobileProps) => {
  const t = useTranslations();
  const router = useRouter();
  const {
    store: {
      state: { auth },
    },
    manager: { handleLogout },
  } = useApplicationContext();

  const handleOnLogoutClick = async () => {
    try {
      await handleLogout();
    } catch (error) {
      console.error("❌ Logout error:", error);
    }
  };

  const handleOnProfileClick = () => {
    router.push(routes.dashboard.profile);
  };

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
        }}
      >
        <Stack sx={{ flexGrow: 1 }}>
          <MenuContent />
          <Divider />
        </Stack>

        <Button fullWidth sx={{ px: 2 }} onClick={handleOnProfileClick}>
          <UserAccountMenuButton user={auth.user as User} isMyProfilePage />
        </Button>

        <Stack sx={{ p: 2 }}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<LogoutRoundedIcon />}
            onClick={handleOnLogoutClick}
          >
            {t("DASHBOARD.MENU.MENU_CONTENT.OPTIONS_MENU.LOGOUT")}
          </Button>
        </Stack>
      </Stack>
    </Drawer>
  );
};

export default SideMenuMobile;
