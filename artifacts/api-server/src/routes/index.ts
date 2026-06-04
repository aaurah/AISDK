import { Router, type IRouter } from "express";
import healthRouter from "./health";
import sdkRouter from "./sdk";
import geminiRouter from "./gemini";
import openrouterRouter from "./openrouter";

const router: IRouter = Router();

router.use(healthRouter);
router.use(sdkRouter);
router.use(geminiRouter);
router.use(openrouterRouter);

export default router;
