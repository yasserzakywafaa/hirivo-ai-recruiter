import END_POINTS from "../models/endpoints";
import MicrosoftController from "../controllers/MicrosoftAuthController";
import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";

const microsoftRouter = Router();

// Microsoft OAuth flow - initiate authentication
microsoftRouter.get(
  END_POINTS.MICROSOFT.INITIATE,
  MicrosoftController.initiateMicrosoftAuth
);

// OAuth callback - handle Microsoft's response
microsoftRouter.get(
  END_POINTS.MICROSOFT.CALLBACK,
  MicrosoftController.handleMicrosoftCallback
);

// Disconnect Microsoft integration
microsoftRouter.delete(
  END_POINTS.MICROSOFT.DISCONNECT,
  authenticateToken,
  MicrosoftController.disconnectMicrosoftIntegration
);

export default microsoftRouter;
