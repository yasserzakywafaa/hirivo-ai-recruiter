import END_POINTS from "../models/endpoints";
import PublicApiController from "../controllers/PublicApiController";
import { apiAuthMiddleware } from "../middleware/apiAuthMiddleware"; // Import the middleware
import { authenticateToken } from "../middleware/authMiddleware";
import express from "express";

const router = express.Router();

// Define the POST endpoint for creating a data via the public API

// Data Routes
router.post(
  END_POINTS.PUBLIC_API.GENERATE_API_KEY,
  authenticateToken,
  PublicApiController.publicApiGenerateApiKey
);

router.delete(
  END_POINTS.PUBLIC_API.DELETE_API_KEY,
  authenticateToken,
  PublicApiController.publicApiDeleteApiKey
);

router.get(
  END_POINTS.PUBLIC_API.GET_ONE_DATA(":dataId"),
  apiAuthMiddleware,
  PublicApiController.publicApiGetOneData
);

router.get(
  END_POINTS.PUBLIC_API.GET_ALL_DATA,
  apiAuthMiddleware,
  PublicApiController.publicApiGetAllDatas
);

router.post(
  END_POINTS.PUBLIC_API.CREATE_DATA,
  apiAuthMiddleware,
  PublicApiController.publicApiCreateData
);

router.delete(
  END_POINTS.PUBLIC_API.DELETE_DATA(":dataId"),
  apiAuthMiddleware,
  PublicApiController.publicApiDeleteData
);

// Integrations Routes
// // PLATFORM
router.put(
  END_POINTS.PUBLIC_API.INTEGRATIONS.PLATFORM.UPDATE_SETTINGS,
  apiAuthMiddleware,
  PublicApiController.publicApiUpdatePLATFORMIntegration
);
router.post(
  END_POINTS.PUBLIC_API.INTEGRATIONS.PLATFORM.PUBLISH,
  apiAuthMiddleware,
  PublicApiController.publicApiPublishToPLATFORM
);

export default router;
