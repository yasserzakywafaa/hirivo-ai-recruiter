import { loginLimiter, registerLimiter } from "../middleware/rateLimiter";
import {
  validateCheckUserExists,
  validateLogin,
  validateRegistration,
} from "../middleware/validation";

import AuthController from "../controllers/AuthController";
import CONFIG from "../config";
import END_POINTS from "../models/endpoints";
import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { requireSelfParam } from "../middleware/companyAccess";
import { upload } from "../middleware/fileUploadMiddleware";

const authRouter = Router();

// Google OAuth routes
authRouter.post(END_POINTS.AUTH.GOOGLE, AuthController.authByGoogle);

authRouter.post(
  END_POINTS.AUTH.REGISTER,
  registerLimiter,
  validateRegistration,
  AuthController.register
);

authRouter.post(
  END_POINTS.AUTH.LOGIN,
  loginLimiter,
  validateLogin,
  AuthController.login
);

authRouter.post(END_POINTS.AUTH.LOGOUT, AuthController.logout);

authRouter.post(END_POINTS.AUTH.REFRESH_TOKEN, AuthController.refreshToken);

authRouter.get(END_POINTS.AUTH.VERIFY_TOKEN, AuthController.verifyToken);

// Protected routes
authRouter.get(
  END_POINTS.AUTH.USER_INFO,
  authenticateToken,
  AuthController.getUserInfo
);
authRouter.patch(
  END_POINTS.AUTH.UPDATE_USER(":userId"),
  authenticateToken,
  requireSelfParam(),
  upload.fields([{ name: CONFIG.REQUEST_FILE_NAME, maxCount: 1 }]),
  AuthController.updateUserInfo
);

authRouter.post(
  END_POINTS.AUTH.CHANGE_PASSWORD(":userId"),
  // Was public: anyone could reset any account's password by id.
  authenticateToken,
  requireSelfParam(),
  AuthController.changePassword
);

authRouter.get(
  END_POINTS.AUTH.CHECK_USER_EXISTS,
  validateCheckUserExists,
  AuthController.checkUserExists
);

export default authRouter;
