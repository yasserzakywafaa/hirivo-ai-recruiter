"use client";

import * as React from "react";

import {
  Dashboard as DashboardIcon,
  LogoutOutlined,
  PersonOutlined,
} from "@mui/icons-material";
import { Box, Divider, ListItemIcon, Typography } from "@mui/material";

import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import { Notify } from "../../Notification/Notification";
import ProfileAvatar from "../../ProfileAvatar";
import { User } from "@/src/lib/types/user";
import { primaryColor } from "@/src/lib/application/shared/themes";
import routes from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { getUserDisplayName } from "@/src/lib/utils/getUserDisplayName";

interface UserAccountMenuButtonProps {
  user: User;
  isMyProfilePage?: boolean;
  isDashboardPage?: boolean;
}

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

const UserAccountMenuButton = (props: UserAccountMenuButtonProps) => {
  const router = useRouter();
  const {
    user,
    isMyProfilePage = false,
    isDashboardPage = false,
  } = props;
  const t = useTranslations();

  const {
    manager: { handleLogout },
  } = useApplicationContext();

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const isMenuOpen = Boolean(anchorEl);

  if (!user) return null;

  const userFullName = getUserDisplayName(user, t("COMMON.ACCOUNT"));

  const handleMenuButtonClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleOnProfileClick = () => {
    router.push(routes.dashboard.profile);
    handleCloseMenu();
  };

  const handleOnDashboardClick = () => {
    router.push(routes.dashboard.root);
    handleCloseMenu();
  };

  const handleOnLogoutClick = async () => {
    try {
      await handleLogout();
      Notify({
        type: "success",
        content: t("APP_BAR.USER_ACCOUNT_MENU.LOGOUT"),
      });
      handleCloseMenu();
    } catch {
      Notify({
        type: "error",
        content: "Error during logout",
      });
    }
  };

  return (
    <>
      <Box
        id="user-account-button"
        aria-haspopup="true"
        aria-expanded={isMenuOpen ? "true" : undefined}
        aria-controls={isMenuOpen ? "user-account-menu" : undefined}
        sx={{
          display: "flex",
          alignItems: "center",
          cursor: "pointer",
          borderRadius: 999,
          px: 1,
          py: 0.5,
          "&:hover": {
            backgroundColor: "action.hover",
          },
        }}
        onClick={handleMenuButtonClick}
      >
        <ProfileAvatar
          user={user}
          verifiedBadgeSize={14}
          withBadge={false}
          avatarSize={{ width: 25, height: 25 }}
        />

        <Typography
          noWrap
          variant="body1"
          color={
            isMyProfilePage || isDashboardPage ? primaryColor : "text.primary"
          }
          sx={{
            ml: 1,
            maxWidth: "100px",
            fontWeight: 600,
            "&:hover": {
              color: primaryColor,
            },
          }}
        >
          {userFullName}
        </Typography>
      </Box>

      <Menu
        open={isMenuOpen}
        anchorEl={anchorEl}
        disableScrollLock
        id="user-account-menu"
        variant="menu"
        onClose={handleCloseMenu}
        slotProps={{
          list: {
            "aria-labelledby": "user-account-button",
          },
        }}
      >
        <MenuItem sx={buttonHoverStylePrimary} onClick={handleOnProfileClick}>
          <ListItemIcon>
            <PersonOutlined fontSize="medium" color="secondary" sx={{ mr: 1 }} />
          </ListItemIcon>
          <Typography
            variant="body1"
            color={isMyProfilePage ? primaryColor : "text.primary"}
          >
            {t("APP_BAR.USER_ACCOUNT_MENU.PROFILE")}
          </Typography>
        </MenuItem>

        <MenuItem sx={buttonHoverStylePrimary} onClick={handleOnDashboardClick}>
          <ListItemIcon>
            <DashboardIcon fontSize="medium" color="secondary" sx={{ mr: 1 }} />
          </ListItemIcon>
          <Typography
            variant="body1"
            color={isDashboardPage ? primaryColor : "text.primary"}
          >
            {t("APP_BAR.USER_ACCOUNT_MENU.DASHBOARD")}
          </Typography>
        </MenuItem>

        <Divider sx={{ my: 1 }} />

        <MenuItem sx={buttonHoverStylePrimary} onClick={handleOnLogoutClick}>
          <ListItemIcon>
            <LogoutOutlined fontSize="medium" color="error" sx={{ mr: 1 }} />
          </ListItemIcon>
          <Typography variant="body1" color="error">
            {t("APP_BAR.USER_ACCOUNT_MENU.LOGOUT")}
          </Typography>
        </MenuItem>
      </Menu>
    </>
  );
};

export default UserAccountMenuButton;
