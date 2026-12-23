import { optionalAuth } from "../middleware/companyAccess";
import { interviewLinkEmailLimiter } from "../middleware/rateLimiter";
import END_POINTS from "../models/endpoints";
import GoogleController from "../controllers/GoogleAuthController";
import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";

const googleRouter = Router();

// Google OAuth flow - initiate authentication
googleRouter.get(
  END_POINTS.GOOGLE.INITIATE,
  GoogleController.initiateGoogleAuth
);

// OAuth callback - handle Google's response
googleRouter.get(
  END_POINTS.GOOGLE.CALLBACK,
  GoogleController.handleGoogleCallback
);

// Disconnect Google integration
googleRouter.delete(
  END_POINTS.GOOGLE.DISCONNECT,
  authenticateToken,
  GoogleController.disconnectGoogleIntegration
);

// Send interview link email via Google
googleRouter.post(
  END_POINTS.GOOGLE.SEND_INTERVIEW_LINK_EMAIL,
  optionalAuth,
  interviewLinkEmailLimiter,
  GoogleController.sendInterviewLinkEmailController
);

export default googleRouter;
