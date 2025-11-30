import express from "express";
import { summarize, analyzeMessage, testLLM, testEmbedding } from "../controllers/aiController.js";
import { ragController } from "../controllers/ragController.js";
import { ragQuery } from "../langchain/rag.js";

const router = express.Router();

/**
 * GET /api/ai/query?q=...
 * Simple RAG query endpoint
 */
router.get("/query", async (req, res) => {
  try {
    const q = req.query.q;

    if (!q) {
      return res.status(400).json({ error: "Missing ?q=" });
    }

    const result = await ragQuery(q);
    res.json(result);

  } catch (error) {
    console.error("RAG Query Error:", error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Existing routes
 */
router.post("/summarize", summarize);
router.post("/agent", analyzeMessage);
router.post("/rag", ragController);

// Test endpoints
router.get("/test", testLLM);
router.get("/embed", testEmbedding);

export default router;
