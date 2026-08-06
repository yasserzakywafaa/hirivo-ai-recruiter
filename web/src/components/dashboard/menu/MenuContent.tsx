"use client";

import * as React from "react";

import {
  AdminPanelSettings,
  AnalyticsOutlined,
  AnalyticsRounded,
  AssignmentRounded,
  BarChartOutlined,
  BusinessOutlined,
  ExpandLess,
  ExpandMore,
  IntegrationInstructions,
  PeopleOutlined,
  PeopleRounded,
  VideoCameraFront,
  VideoCameraFrontOutlined,
} from "@mui/icons-material";
import { Collapse, Divider } from "@mui/material";
import LocaleSwitcher, {
  LocaleOriginatorEnum,
} from "../../shared/LocaleSwitcher";
import { User, UserRoleEnum } from "@/src/lib/types/user";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import Image from "next/image";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { getCompanyById } from "@/src/lib/api/(services)/company";
import { primaryColor } from "@/src/lib/application/shared/themes";
import routes from "@/src/lib/application/routes";
import { useApplicationContext } from "@/src/lib/application/store/Provider";
import { useDashboardMenuContext } from "./store/Provider";
import useLocalDirection from "@/src/lib/hooks/useLocalDirection";
import useRoleBasedAccess from "@/src/lib/hooks/useRoleBasedAccess";
import { useTranslations } from "next-intl";

export interface MenuItem {
  text: string;
  path: string;
  hide?: boolean;
  secondaryText: string;
  icon: React.ReactElement;
  subItems?: MenuItem[];
  isDisabled?: boolean;
  renderType?: MenuContentRenderType;
  requiresRole?: UserRoleEnum | UserRoleEnum[];
  onClick?: (item: MenuItem) => void;
  requiresPermission?: (user: User | null) => boolean;
}

export enum MenuContentRenderType {
  BUTTON = "BUTTON",
  MENU_ITEM = "MENU_ITEM",
}

const MenuContent = () => {
  const router = useRouter();
  const t = useTranslations();
  const pathname = usePathname();
  const hasRTL = useLocalDirection();
  const { filterMenuItems } = useRoleBasedAccess();
  const [openMenuItem, setOpenMenuItem] = useState<string | null>(() => {
    // Check if current pathname matches any admin subitem paths
    const adminSubPaths = [
      routes.dashboard.admin.users.root,
      routes.dashboard.admin.companies.root,
      routes.dashboard.admin.jobs.root,
      routes.dashboard.admin.interviews.root,
    ];

    const isOnAdminSubPage = adminSubPaths.some((subPath) =>
      pathname.includes(subPath)
    );

    return isOnAdminSubPage ? routes.dashboard.admin.root : null;
  });

  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();

  const {
    store: {
      state: { company },
      setCompany,
    },
  } = useDashboardMenuContext();

  const mainListItems: MenuItem[] = [
    {
      text: t("DASHBOARD.MENU.MENU_CONTENT.JOBS"),
      secondaryText: "",
      icon: <AnalyticsRounded />,
      path: routes.dashboard.jobs.root,
    },
    {
      text: t("DASHBOARD.MENU.MENU_CONTENT.INTERVIEWS"),
      secondaryText: "",
      icon: <VideoCameraFront />,
      path: routes.dashboard.interviews,
    },
    {
      text: t("DASHBOARD.MENU.MENU_CONTENT.CANDIDATES"),
      secondaryText: "",
      icon: <PeopleRounded />,
      path: routes.dashboard.candidates.root,
    },
    {
      text: t("DASHBOARD.MENU.MENU_CONTENT.BILLING"),
      secondaryText: "",
      icon: <AssignmentRounded />,
      path: routes.dashboard.billing.root,
      // requiresRole: [UserRole.company_admin, UserRole.super_admin],
    },
    {
      text: t("DASHBOARD.MENU.MENU_CONTENT.INTEGRATIONS"),
      secondaryText: "",
      icon: <IntegrationInstructions />,
      path: routes.dashboard.integrations,
    },

    {
      text: t("DASHBOARD.MENU.MENU_CONTENT.ADMIN.TITLE"),
      secondaryText: "",
      icon: <AdminPanelSettings />,
      path: routes.dashboard.admin.root,
      renderType: MenuContentRenderType.MENU_ITEM,
      requiresRole: [UserRoleEnum.super_admin, UserRoleEnum.admin],
      subItems: [
        {
          text: t("DASHBOARD.MENU.MENU_CONTENT.ADMIN.USERS"),
          secondaryText: "",
          icon: <PeopleOutlined color="primary" />,
          path: routes.dashboard.admin.users.root,
        },
        {
          text: t("DASHBOARD.MENU.MENU_CONTENT.ADMIN.COMPANIES"),
          secondaryText: "",
          hide: true,
          icon: <BusinessOutlined color="primary" />,
          path: routes.dashboard.admin.companies.root,
        },
        {
          text: t("DASHBOARD.MENU.MENU_CONTENT.ADMIN.JOBS"),
          secondaryText: "",
          hide: false,
          icon: <AnalyticsOutlined color="primary" />,
          path: routes.dashboard.admin.jobs.root,
        },
        {
          text: t("DASHBOARD.MENU.MENU_CONTENT.ADMIN.CANDIDATES"),
          secondaryText: "",
          hide: true,
          icon: <PeopleOutlined color="primary" />,
          path: routes.dashboard.admin.candidates.root,
        },
        {
          text: t("DASHBOARD.MENU.MENU_CONTENT.ADMIN.INTERVIEWS"),
          secondaryText: "",
          // hide: true,
          icon: <VideoCameraFrontOutlined color="primary" />,
          path: routes.dashboard.admin.interviews.root,
        },
        {
          text: t("DASHBOARD.MENU.MENU_CONTENT.ADMIN.STATISTICS"),
          secondaryText: "",
          hide: true,
          icon: <BarChartOutlined color="primary" />,
          path: routes.dashboard.admin.statistics.root,
        },
      ],
    },
  ];

  const secondaryListItems: MenuItem[] = [];

  const filteredMainListItems = filterMenuItems(mainListItems);
  const filteredSecondaryListItems = filterMenuItems(secondaryListItems);

  const handleOnMenuItemMenuButtonClick = (item: MenuItem) => () => {
    if (openMenuItem === item.path) {
      setOpenMenuItem(null);
    } else {
      setOpenMenuItem(item.path);
    }

    if (item.onClick) {
      item.onClick(item);
    }
  };

  const handleNavigation = (path: string) => () => {
    router.push(path);
  };

  const handleFetchCompanyInfo = async (companyId: string) => {
    if (!companyId) {
      setCompany(null);
      return;
    }

    const company = await getCompanyById(companyId);
    setCompany(company);
  };

  const renderMenuItem = (item: MenuItem) => {
    if (item.hide) {
      return null;
    }

    switch (item.renderType) {
      case MenuContentRenderType.MENU_ITEM:
        return (
          <React.Fragment key={item.path}>
            <ListItem key={item.path} disablePadding>
              <ListItemButton
                disabled={item.isDisabled}
                selected={openMenuItem === item.path}
                onClick={handleOnMenuItemMenuButtonClick(item)}
              >
                <ListItemIcon sx={{ color: primaryColor }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  secondary={item.secondaryText || ""}
                  sx={{
                    textAlign: hasRTL ? "right" : "left",
                  }}
                />
                {openMenuItem ? <ExpandLess /> : <ExpandMore />}
              </ListItemButton>
            </ListItem>
            <Collapse
              in={openMenuItem === item.path}
              timeout="auto"
              unmountOnExit
            >
              <List component="div" dense>
                {item.subItems?.map((subItem) => {
                  if (subItem.hide) {
                    return null;
                  }

                  return (
                    <ListItem key={subItem.path}>
                      <ListItemButton
                        disabled={subItem.isDisabled}
                        selected={pathname.includes(subItem.path)}
                        onClick={handleNavigation(subItem.path)}
                      >
                        <ListItemIcon>{subItem.icon}</ListItemIcon>
                        <ListItemText primary={subItem.text} />
                      </ListItemButton>
                    </ListItem>
                  );
                })}
              </List>
            </Collapse>
          </React.Fragment>
        );
      default:
        return (
          <ListItem key={item.path} disablePadding>
            <ListItemButton
              disabled={item.isDisabled}
              selected={pathname.includes(item.path)}
              onClick={handleNavigation(item.path)}
            >
              <ListItemIcon sx={{ color: primaryColor }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.text}
                secondary={item.secondaryText || ""}
                sx={{
                  textAlign: hasRTL ? "right" : "left",
                }}
              />
            </ListItemButton>
          </ListItem>
        );
    }
  };

  useEffect(() => {
    if (auth.user?.companyId) {
      handleFetchCompanyInfo(auth.user.companyId);
    }
  }, [auth]);

  return (
    <Stack sx={{ flexGrow: 1, p: 1, justifyContent: "space-between" }}>
      <List>{filteredMainListItems.map((item) => renderMenuItem(item))}</List>

      <List>
        {filteredSecondaryListItems.map((item) => (
          <ListItem key={item.path} disablePadding>
            <ListItemButton
              disabled={item.isDisabled}
              selected={pathname === item.path}
              onClick={handleNavigation(item.path)}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.text}
                secondary={item.secondaryText || ""}
              />
            </ListItemButton>
          </ListItem>
        ))}

        <LocaleSwitcher originator={LocaleOriginatorEnum.DASHBOARD} />

        {company && company.logo && (
          <ListItem
            disablePadding
            sx={{ cursor: "pointer" }}
            onClick={handleNavigation(routes.dashboard.company)}
          >
            <ListItemButton
              sx={{
                display: "flex",
                alignItems: "center",
                px: 2,
                gap: 1,
              }}
            >
              {company && company.logo && (
                <Image
                  src={company.logo}
                  alt={company.name || "user-company-logo"}
                  width={100}
                  height={100}
                  style={{
                    width: "34px",
                    height: "34px",
                    objectFit: "contain",
                  }}
                />
              )}

              <ListItemText
                primary={company.name.toUpperCase()}
                secondary={company.website}
                sx={{ px: 1 }}
                slotProps={{
                  primary: {
                    sx: {
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      textOverflow: "ellipsis",
                    },
                  },
                  secondary: {
                    sx: {
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      textOverflow: "ellipsis",
                    },
                  },
                }}
              />
            </ListItemButton>
          </ListItem>
        )}

        {company && !company.logo && company.name && (
          <>
            <Divider />

            <ListItemButton
              sx={{
                textAlign: "center",
                width: "100%",
              }}
              onClick={handleNavigation(routes.dashboard.company)}
            >
              <Typography variant="h6">{company.name.toUpperCase()}</Typography>
            </ListItemButton>
          </>
        )}
      </List>
    </Stack>
  );
};

export default MenuContent;
