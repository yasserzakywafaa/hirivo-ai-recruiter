"use client";

import * as React from "react";

import { Box, Divider, ListItemIcon, Typography } from "@mui/material";
import {
  LogoutOutlined,
  ModeNightOutlined,
  RefreshOutlined,
  Settings,
  WbSunnyOutlined,
} from "@mui/icons-material";

import { JSX } from "react";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { Notify } from "../../Notification/Notification";
import { primaryColor } from "@/src/lib/application/shared/themes";
//  import routes from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";

// import { usePathname, useRouter } from "next/navigation";

export interface SettingsMenuButtonProps {
  children?: JSX.Element;
  hasIcon?: boolean;
}

const SettingsMenuButton = (props: SettingsMenuButtonProps) => {
  // const router = useRouter();
  // const pathname = usePathname();
  const {
    store: {
      state: { themeMode, auth },
      toggleThemeMode,
    },
    manager: { handleLogout },
  } = useApplicationContext();
  const [element, setElement] = React.useState<null | HTMLElement>(null);

  const isOpen = Boolean(element);
  // const isUserPrivatePages = pathname == routes.myProfile(":userId");

  const handleMenuButtonClick = (event: React.MouseEvent<HTMLElement>) => {
    setElement(event.currentTarget);
  };

  const handleCloseMenu = () => setElement(null);

  const handleOnRefreshClick = () => {
    window.location.reload();
  };

  const handleOnLogoutClick = async () => {
    try {
      await handleLogout();
      Notify({
        type: "success",
        content: "Logged out successfully",
      });
    } catch (error) {
      Notify({
        type: "error",
        content: "Error during logout",
      });
    }
  };

  const buttonHoverStylePrimary = {
    "&:hover": {
      "& .MuiTypography-root": {
        color: primaryColor,
      },
      "& .MuiSvgIcon-root": {
        color: primaryColor,
      },
    },
  };

  return (
    <>
      <Box
        id="user-account-button"
        aria-haspopup="true"
        aria-expanded={isOpen ? "true" : undefined}
        aria-controls={isOpen ? "settings-button" : undefined}
        sx={{
          display: "flex",
          alignItems: "center",
          cursor: "pointer",
        }}
        onClick={handleMenuButtonClick}
      >
        {props.hasIcon && (
          <Settings fontSize="medium" color="secondary" sx={{ mr: 1 }} />
        )}

        {props.children}
      </Box>

      <Menu
        open={isOpen}
        anchorEl={element}
        disableScrollLock
        id="user-account-menu"
        MenuListProps={{
          "aria-labelledby": "settings-account-button",
        }}
        variant="menu"
        onClose={handleCloseMenu}
      >
        <MenuItem sx={{ ...buttonHoverStylePrimary }} onClick={toggleThemeMode}>
          <ListItemIcon>
            {themeMode === "dark" ? (
              <WbSunnyOutlined
                fontSize="medium"
                color="secondary"
                sx={{ mr: 1 }}
              />
            ) : (
              <ModeNightOutlined
                fontSize="medium"
                color="secondary"
                sx={{ mr: 1 }}
              />
            )}
          </ListItemIcon>

          <Typography variant="body1">Theme</Typography>
        </MenuItem>

        <MenuItem
          sx={{ ...buttonHoverStylePrimary }}
          onClick={handleOnRefreshClick}
        >
          <RefreshOutlined fontSize="medium" color="secondary" sx={{ mr: 1 }} />
          <Typography variant="body1">Refresh App</Typography>
        </MenuItem>

        {auth.isAuthenticated ? (
          <>
            <Divider />

            <MenuItem
              sx={{ ...buttonHoverStylePrimary }}
              onClick={handleOnLogoutClick}
            >
              <ListItemIcon>
                <LogoutOutlined
                  fontSize="medium"
                  color="secondary"
                  sx={{ mr: 1 }}
                />
              </ListItemIcon>

              <Typography variant="body1">Logout</Typography>
            </MenuItem>
          </>
        ) : (
          []
        )}
      </Menu>
    </>
  );
};

export default SettingsMenuButton;
