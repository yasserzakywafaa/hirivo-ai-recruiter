"use client";

import * as React from "react";

import { ArrowDropDown, Dashboard, Logout, Person } from "@mui/icons-material";
import { Box, ListItemIcon, Stack, Typography } from "@mui/material";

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

interface UserAccountMenuButtonProps {
  user: User;
  isMyProfilePage?: boolean;
  withMenuOptions?: boolean;
}

const UserAccountMenuButton = (props: UserAccountMenuButtonProps) => {
  const router = useRouter();
  const { user, isMyProfilePage = false, withMenuOptions = false } = props;
  const t = useTranslations();

  const {
    manager: { handleLogout },
  } = useApplicationContext();

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const isMenuOpen = Boolean(anchorEl);

  if (!user) return null;

  const userFullName = `${user.name.givenName} ${user.name.familyName.charAt(
    0
  )}.`;

  const handleMenuButtonClick = (event: React.MouseEvent<HTMLElement>) => {
    if (withMenuOptions) {
      setAnchorEl(event.currentTarget);
    }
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
        content: "Logged out successfully",
      });
      handleCloseMenu();
    } catch (error) {
      Notify({
        type: "error",
        content: "Error during logout",
      });
    }
  };

  const renderContent = () => {
    return (
      <Stack
        gap={2}
        paddingX={1}
        width="100%"
        direction="row"
        alignItems="center"
      >
        <ProfileAvatar
          user={user}
          verifiedBadgeSize={14}
          withBadge={false}
          avatarSize={{ width: 35, height: 35 }}
        />

        <Typography
          noWrap
          variant="body1"
          fontWeight="bold"
          color={isMyProfilePage ? primaryColor : "text.primary"}
          sx={{ maxWidth: "100px", gap: 1 }}
        >
          {userFullName}
        </Typography>
      </Stack>
    );
  };

  if (withMenuOptions) {
    return (
      <>
        <Box
          id="user-account-menu-button"
          aria-haspopup="true"
          aria-expanded={isMenuOpen ? "true" : undefined}
          aria-controls={isMenuOpen ? "user-account-menu" : undefined}
          sx={{
            display: "flex",
            alignItems: "center",
            cursor: "pointer",
          }}
          onClick={handleMenuButtonClick}
        >
          {renderContent()}

          <ArrowDropDown fontSize="medium" color="primary" />
        </Box>

        <Menu
          open={isMenuOpen}
          anchorEl={anchorEl}
          disableScrollLock
          id="user-account-menu"
          variant="menu"
          onClose={handleCloseMenu}
        >
          <MenuItem onClick={handleOnDashboardClick}>
            <ListItemIcon>
              <Dashboard fontSize="medium" color="primary" sx={{ mr: 1 }} />
            </ListItemIcon>
            <Typography variant="body1">
              {t("APP_BAR.USER_ACCOUNT_MENU.DASHBOARD")}
            </Typography>
          </MenuItem>

          <MenuItem onClick={handleOnProfileClick}>
            <ListItemIcon>
              <Person fontSize="medium" color="primary" sx={{ mr: 1 }} />
            </ListItemIcon>
            <Typography variant="body1">
              {t("APP_BAR.USER_ACCOUNT_MENU.PROFILE")}
            </Typography>
          </MenuItem>

          <MenuItem onClick={handleOnLogoutClick}>
            <ListItemIcon>
              <Logout fontSize="medium" color="primary" sx={{ mr: 1 }} />
            </ListItemIcon>
            <Typography variant="body1">
              {t("APP_BAR.USER_ACCOUNT_MENU.LOGOUT")}
            </Typography>
          </MenuItem>
        </Menu>
      </>
    );
  }

  return renderContent();
};

export default UserAccountMenuButton;
