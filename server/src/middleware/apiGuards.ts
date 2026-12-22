/**
 * Auth and role guards for whole route prefixes, mounted in server.ts before
 * the routers, so a route added under a guarded prefix is protected by default.
 * Mixed public/private areas (interviews, companies) are guarded per route.
 */
import { UserRoleEnum } from "../models/types/user";
import { authenticateToken } from "./authMiddleware";
import { requireAnyRole, requirePlatformAdmin } from "./companyAccess";
import { createPrefixGuard } from "@yasserzakywafaa/server-core";

export const apiGuard = createPrefixGuard([
  // Candidate records, resumes and applications: recruiters only.
  { prefix: "/api/v1/candidates", handlers: [authenticateToken] },
  // Platform administration.
  { prefix: "/api/v1/admin", handlers: [authenticateToken, requirePlatformAdmin] },
  // Generic AI data generation (no client caller; paid model calls).
  { prefix: "/api/v1/openai", handlers: [authenticateToken, requirePlatformAdmin] },
  // Publishing to external sites with supplied credentials.
  {
    prefix: "/api/v1/integrations",
    handlers: [
      authenticateToken,
      requireAnyRole(UserRoleEnum.company_admin, UserRoleEnum.admin, UserRoleEnum.super_admin),
    ],
  },
]);
