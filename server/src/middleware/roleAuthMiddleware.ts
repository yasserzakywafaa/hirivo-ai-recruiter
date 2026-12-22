import { NextFunction, Request, Response } from "express";
import { User, UserRoleEnum } from "../models/types/user";

// Type for permission check functions
export type PermissionCheck = (user: User | null) => boolean;

// Utility functions for role checks (same as client-side)
export const hasAdminRights = (
  req: Request,
  res: Response,
  next: NextFunction
): Response | void => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });
    }

    // Check if user has admin roles
    const roles = Array.isArray(user.roles) ? user.roles : user["role"];
    const adminRoles = [UserRoleEnum.super_admin, UserRoleEnum.admin];
    const hasAccess = roles.some((role: UserRoleEnum) =>
      adminRoles.includes(role)
    );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: "⚠️ Insufficient permissions. Admin access required.",
      });
    }

    next();
  } catch (error) {
    console.error("❌ Error in hasAdminRights middleware:", error);
    return res.status(500).json({
      success: false,
      message: "❌  Internal server error",
    });
  }
};

export const hasCompanyAdminRights = (user: User | null): boolean => {
  if (!user) return false;
  return user.roles.includes(UserRoleEnum.company_admin);
};

export const canManageCompanyBilling = (user: User | null): boolean => {
  if (!user) return false;
  // Company admins and super admins can manage billing
  return (
    user.roles.includes(UserRoleEnum.company_admin) ||
    user.roles.includes(UserRoleEnum.super_admin)
  );
};

// Middleware factory for role-based authorization
export const requireRole = (...roles: UserRoleEnum[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        message: "❌ Unauthorized: User not found",
      });
    }

    const hasRequiredRole = roles.some((role) => user.roles.includes(role));

    if (!hasRequiredRole) {
      return res.status(403).json({
        message: "❌ Forbidden: Insufficient permissions",
        requiredRoles: roles,
        userRole: user.roles,
      });
    }

    return next();
  };
};

// Middleware factory for permission-based authorization
export const requirePermission = (permissionCheck: PermissionCheck) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        message: "❌ Unauthorized: User not found",
      });
    }

    if (!permissionCheck(user)) {
      return res.status(403).json({
        message: "❌ Forbidden: Insufficient permissions",
        userRole: user.roles,
      });
    }

    return next();
  };
};

// Specific middleware for common use cases
export const requireBillingAccess = requirePermission(canManageCompanyBilling);
export const requireSuperAdmin = requireRole(UserRoleEnum.super_admin);
export const requireAdmin = requireRole(
  UserRoleEnum.super_admin,
  UserRoleEnum.admin
);

// Middleware to ensure user belongs to the same company (for company-scoped resources)
export const requireSameCompany = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const user = req.user;
  const { companyId } = req.params;

  if (!user) {
    return res.status(401).json({
      message: "❌ Unauthorized: User not found",
    });
  }
  if (!companyId) {
    return res.status(400).json({
      message: "❌ Bad Request: Company ID is required",
    });
  }

  // Platform admins can access any company. Company admins only their own
  // (checked below): the role alone must not open other companies.
  if (
    user.roles &&
    (user.roles.includes(UserRoleEnum.super_admin) ||
      user.roles.includes(UserRoleEnum.admin))
  ) {
    return next();
  }

  // Check if user belongs to the requested company
  if (user.companyId !== companyId) {
    return res.status(403).json({
      message:
        "❌ Forbidden: You can only access resources from your own company",
      userCompanyId: user.companyId,
      requestedCompanyId: companyId,
    });
  }

  next();
};
