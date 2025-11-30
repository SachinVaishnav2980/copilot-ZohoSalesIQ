// backend/src/routes/agentRoutes.js
import express from "express";
import { agentHandler } from "../controllers/agentController.js";

const router = express.Router();

// Correct route
router.post("/", agentHandler);

export default router;
