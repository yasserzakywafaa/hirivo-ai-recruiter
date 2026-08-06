import { User, UserRoleEnum } from "../types/user";

import { MenuItem } from "@/src/components/dashboard/menu/MenuContent";
import { canManageCompanyBilling } from "../utils/getUserRoles";
import { useApplicationContext } from "../application/store/Provider";

interface UseRoleBasedAccessReturn {
  user: User | null;
  hasRole: (role: UserRoleEnum | UserRoleEnum[]) => boolean;
  hasAdminRights: (user: User | null) => boolean;
  hasSuperAdminRights: (user: User | null) => boolean;
  hasCompanyAdminRights: (user: User | null) => boolean;
  hasPermission: (permissionFn: (user: User | null) => boolean) => boolean;
  filterMenuItems: (items: MenuItem[]) => MenuItem[];
  canAccessBilling: boolean;
  isCompanyAdmin: boolean;
  isAdmin: boolean;
}

const useRoleBasedAccess = (): UseRoleBasedAccessReturn => {
  const {
    store: {
      state: { auth },
    },
  } = useApplicationContext();

  const user = auth.user;

  const hasRole = (role: UserRoleEnum | UserRoleEnum[]): boolean => {
    if (!user) return false;

    const requiredRoles = Array.isArray(role) ? role : [role];
    return requiredRoles.some((r) => user.roles.includes(r));
  };

  const hasPermission = (
    permissionFn: (user: User | null) => boolean
  ): boolean => {
    return permissionFn(user);
  };

  const filterMenuItems = (items: MenuItem[]): MenuItem[] => {
    return items.filter((item) => {
      // If no role or permission requirements, show to all users
      if (!item.requiresRole && !item.requiresPermission) {
        return true;
      }

      // Check role requirements
      if (item.requiresRole) {
        const requiredRoles = Array.isArray(item.requiresRole)
          ? item.requiresRole
          : [item.requiresRole];

        const userHasRequiredRole = requiredRoles.some((role) =>
          user?.roles.includes(role)
        );

        if (!userHasRequiredRole) {
          return false;
        }
      }

      // Check permission requirements
      if (item.requiresPermission) {
        return item.requiresPermission(user);
      }

      return true;
    });
  };

  const hasAdminRights = (user: User | null): boolean => {
    if (!user) return false;
    return (
      user.roles.includes(UserRoleEnum.super_admin) ||
      user.roles.includes(UserRoleEnum.admin)
    );
  };

  const hasSuperAdminRights = (user: User | null): boolean => {
    if (!user) return false;
    return user.roles.includes(UserRoleEnum.super_admin);
  };

  const hasCompanyAdminRights = (user: User | null): boolean => {
    if (!user) return false;
    return user.roles.includes(UserRoleEnum.company_admin);
  };

  return {
    user,
    hasRole,
    hasPermission,
    filterMenuItems,
    hasAdminRights,
    hasSuperAdminRights,
    hasCompanyAdminRights,
    canAccessBilling: canManageCompanyBilling(user),
    isCompanyAdmin: hasCompanyAdminRights(user),
    isAdmin: hasAdminRights(user),
  };
};

export default useRoleBasedAccess;
