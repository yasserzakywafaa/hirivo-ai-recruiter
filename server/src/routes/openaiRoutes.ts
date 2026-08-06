import END_POINTS from "../models/endpoints";
import OpenAIController from "../controllers/OpenAIController";
import { Router } from "express";

const openAIRouter = Router();

// Define API routes
openAIRouter.post(END_POINTS.OPENAI.CREATE.DATA, OpenAIController.create);

export default openAIRouter;
