import AdminController from "../controllers/AdminController";
import END_POINTS from "../models/endpoints";
import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { hasAdminRights } from "../middleware/roleAuthMiddleware";

const adminRoutes = Router();

// Define API routes
adminRoutes.get(
  END_POINTS.ADMIN.USERS.GET_ALL_USERS,
  authenticateToken,
  hasAdminRights,
  AdminController.getAllUsers
);

// adminRoutes.get(
//   END_POINTS.ADMIN.USERS.GET_USER_BY_ID(":userId"),
//   AdminController.getUserById
// );

adminRoutes.put(
  END_POINTS.ADMIN.USERS.BLOCK_USER(":userId"),
  authenticateToken,
  hasAdminRights,
  AdminController.blockUser
);

adminRoutes.put(
  END_POINTS.ADMIN.USERS.UNBLOCK_USER(":userId"),
  authenticateToken,
  hasAdminRights,
  AdminController.unblockUser
);

adminRoutes.delete(
  END_POINTS.ADMIN.USERS.DELETE_USER(":userId"),
  authenticateToken,
  hasAdminRights,
  AdminController.deleteUser
);
adminRoutes.get(
  END_POINTS.ADMIN.JOBS.GET_ALL_JOBS,
  authenticateToken,
  hasAdminRights,
  AdminController.getAllJobs
);

adminRoutes.get(
  END_POINTS.ADMIN.INTERVIEWS.GET_ALL_INTERVIEWS,
  authenticateToken,
  hasAdminRights,
  AdminController.getAllInterviews
);

export default adminRoutes;
