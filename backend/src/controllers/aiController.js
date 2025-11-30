// src/controllers/aiController.js

import { generateAnswer } from "../langchain/llm.js";
import { ragQuery } from "../langchain/rag.js";

// 1. Simple chatbot analyzer
export async function analyzeMessage(req, res) {
  try {
    const { message } = req.body;
    const reply = await generateAnswer(message);
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// 2. RAG summarizer
export async function summarize(req, res) {
  try {
    const { q } = req.body;
    const result = await ragQuery(q);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// 3. LLM Test
export async function testLLM(req, res) {
  try {
    const reply = await generateAnswer("Say 'LLM test OK'");
    res.json({ message: reply });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// 4. Embedding Test
export async function testEmbedding(req, res) {
  try {
    const { generateEmbedding } = await import("../langchain/embeddings.js");
    const vec = await generateEmbedding("hello world");
    res.json({ message: "Embedding OK", dimensions: vec.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
