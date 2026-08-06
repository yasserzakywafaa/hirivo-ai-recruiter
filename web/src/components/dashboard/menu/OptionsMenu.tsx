import * as React from "react";

import Divider, { dividerClasses } from "@mui/material/Divider";
import ListItemIcon, { listItemIconClasses } from "@mui/material/ListItemIcon";

import ListItemText from "@mui/material/ListItemText";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import Menu from "@mui/material/Menu";
import MenuButton from "../MenuButton";
import MoreVertRoundedIcon from "@mui/icons-material/MoreVertRounded";
import MuiMenuItem from "@mui/material/MenuItem";
import { listClasses } from "@mui/material/List";
import { paperClasses } from "@mui/material/Paper";
import routes from "@/src/lib/application/routes";
import { styled } from "@mui/material/styles";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

const MenuItem = styled(MuiMenuItem)({
  margin: "2px 0",
});

const OptionsMenu = () => {
  const t = useTranslations();
  const router = useRouter();
  const {
    manager: { handleLogout },
  } = useApplicationContext();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleOnProfileClick = () => {
    router.push(routes.dashboard.profile);
    handleClose();
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleOnLogoutClick = async () => {
    try {
      await handleLogout();
    } catch (error) {
      console.error("❌ Logout error:", error);
    }
  };

  return (
    <React.Fragment>
      <MenuButton
        aria-label="Open menu"
        onClick={handleClick}
        sx={{ borderColor: "transparent" }}
      >
        <MoreVertRoundedIcon />
      </MenuButton>

      <Menu
        anchorEl={anchorEl}
        id="menu"
        open={open}
        onClose={handleClose}
        onClick={handleClose}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        sx={{
          [`& .${listClasses.root}`]: {
            padding: "4px",
          },
          [`& .${paperClasses.root}`]: {
            padding: 0,
          },
          [`& .${dividerClasses.root}`]: {
            margin: "4px -4px",
          },
        }}
      >
        <MenuItem onClick={handleOnProfileClick}>
          {t("DASHBOARD.MENU.MENU_CONTENT.OPTIONS_MENU.PROFILE")}
        </MenuItem>

        <Divider />

        <MenuItem
          onClick={handleOnLogoutClick}
          sx={{
            [`& .${listItemIconClasses.root}`]: {
              ml: "auto",
              minWidth: 0,
            },
          }}
        >
          <ListItemText>
            {t("DASHBOARD.MENU.MENU_CONTENT.OPTIONS_MENU.LOGOUT")}
          </ListItemText>
          <ListItemIcon>
            <LogoutRoundedIcon fontSize="small" />
          </ListItemIcon>
        </MenuItem>
      </Menu>
    </React.Fragment>
  );
};

export default OptionsMenu;
