// backend/src/langchain/embeddings.js
import dotenv from "dotenv";
dotenv.config();

import OpenAI from "openai";
import axios from "axios";
import { GoogleGenerativeAI } from "@google/generative-ai";

const openaiKey = process.env.OPENAI_API_KEY;
const geminiKey = process.env.GEMINI_API_KEY;
const deepseekKey = process.env.DEEPSEEK_API_KEY;
const groqKey = process.env.GROQ_API_KEY;

async function tryProvider(name, fn) {
  try {
    console.log(`Embedding provider: ${name}`);
    const v = await fn();
    if (v && Array.isArray(v)) return v;
  } catch (err) {
    console.warn(`${name} embedding failed:`, err?.message ?? err);
  }
  return null;
}

/**
 * generateEmbedding(text)
 * Tries: Gemini -> OpenAI -> DeepSeek -> Groq
 * Returns embedding array (numbers)
 */
export async function generateEmbedding(text) {
  // 1) GEMINI
  const gemini = await tryProvider("Gemini", async () => {
    if (!geminiKey) throw new Error("GEMINI_API_KEY missing");
    const client = new GoogleGenerativeAI(geminiKey);
    const model = client.getGenerativeModel({ model: "text-embedding-004" });
    const resp = await model.embedContent(text);
    // resp.embedding may be typed; convert to Array
    if (resp && resp.embedding) {
      const values = resp.embedding.values ?? resp.embedding;
      return Array.isArray(values) ? values : Array.from(values);
    }
    throw new Error("Gemini embed response malformed");
  });
  if (gemini) return gemini;

  // 2) OPENAI
  const openai = await tryProvider("OpenAI", async () => {
    if (!openaiKey) throw new Error("OPENAI_API_KEY missing");
    const client = new OpenAI({ apiKey: openaiKey });
    const r = await client.embeddings.create({
      model: "text-embedding-3-small",
      input: text,
    });
    return r?.data?.[0]?.embedding ?? null;
  });
  if (openai) return openai;

  // 3) DEEPSEEK (HTTP)
  const deepseek = await tryProvider("DeepSeek", async () => {
    if (!deepseekKey) throw new Error("DEEPSEEK_API_KEY missing");
    const r = await axios.post(
      "https://api.deepseek.com/v1/embeddings",
      { model: "deepseek-embedding", input: text },
      { headers: { Authorization: `Bearer ${deepseekKey}` } }
    );
    return r?.data?.data?.[0]?.embedding ?? null;
  });
  if (deepseek) return deepseek;

  // 4) GROQ (HTTP / SDK)
  const groq = await tryProvider("Groq", async () => {
    if (!groqKey) throw new Error("GROQ_API_KEY missing");
    // Try via HTTP if sdk missing — prefer generic HTTP to avoid package issues
    const r = await axios.post(
      "https://api.groq.ai/v1/embeddings",
      { model: "embed-mixtral-8x" , input: text },
      { headers: { Authorization: `Bearer ${groqKey}`, "Content-Type": "application/json" } }
    );
    return r?.data?.data?.[0]?.embedding ?? null;
  });
  if (groq) return groq;

  throw new Error("All embedding providers failed.");
}
