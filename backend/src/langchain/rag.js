// backend/src/langchain/rag.js
import { generateAnswer } from "./llm.js";
import { searchDocuments } from "../db/supabase.js";

export async function ragQuery(query, topK = 5) {
  // 1) retrieve nearest docs from Supabase
  const docs = await searchDocuments(query, topK);

  const context = (docs || []).map((d, i) => `(${i + 1}) ${d.content}`).join("\n\n");

  const prompt = `
You are a helpful support assistant. Use ONLY the context below to answer the question.
If the answer is not in the context, answer: "Not found in knowledge base."

Context:
${context}

Question:
${query}
`;

  // 2) get final answer from LLM fallback
  const result = await generateAnswer(prompt);

  return { answer: result, contextUsed: docs };
}
