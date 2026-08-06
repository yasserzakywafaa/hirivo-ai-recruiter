import END_POINTS from "../models/endpoints";
import IntegrationsController from "../controllers/IntegrationsController";
import { Router } from "express";

const integrationsRouter = Router();

// Define API routes
integrationsRouter.post(
  END_POINTS.INTEGRATIONS.PLATFORM.TEST_CONNECTION,
  IntegrationsController.PLATFORM.testPLATFORMConnection
);

integrationsRouter.post(
  END_POINTS.INTEGRATIONS.PLATFORM.PUBLISH,
  IntegrationsController.PLATFORM.publishToPLATFORMSite
);

export default integrationsRouter;
