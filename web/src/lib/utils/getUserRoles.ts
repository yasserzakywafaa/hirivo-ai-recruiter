import { User, UserRoleEnum } from "../types/user";

export const hasAdminRights = (user: User | null): boolean => {
  if (!user) return false;

  return (
    user.roles &&
    (user.roles.includes(UserRoleEnum.super_admin) ||
      user.roles.includes(UserRoleEnum.admin))
  );
};

export const hasCompanyAdminRights = (user: User | null): boolean => {
  if (!user) return false;

  return (
    user.roles &&
    (user.roles.includes(UserRoleEnum.company_admin) || hasAdminRights(user))
  );
};

export const canManageCompanyBilling = (user: User | null): boolean => {
  if (!user) return false;

  // Company admins and super admins can manage billing
  return (
    user.roles &&
    (user.roles.includes(UserRoleEnum.company_admin) ||
      user.roles.includes(UserRoleEnum.super_admin))
  );
};
