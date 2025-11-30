// backend/src/db/supabase.js
import dotenv from "dotenv";
dotenv.config();

import { createClient } from "@supabase/supabase-js";
import { generateEmbedding } from "../langchain/embeddings.js";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.warn("Supabase keys missing in .env");
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

/**
 * insertDocument(content, metadata)
 * - generates embedding (via embeddings.generateEmbedding)
 * - inserts into kb_docs table
 */
export async function insertDocument(content, metadata = {}) {
  const embedding = await generateEmbedding(content);

  const { data, error } = await supabase
    .from("kb_docs")
    .insert([{ content, metadata, embedding }])
    .select();

  if (error) throw error;
  return data;
}

/**
 * searchDocuments(query, topK)
 * - creates embedding for query and calls match_documents RPC
 */
export async function searchDocuments(query, topK = 3, threshold = 0.0) {
  const query_embedding = await generateEmbedding(query);

  const { data, error } = await supabase.rpc("match_documents", {
    query_embedding,
    match_threshold: threshold,
    match_count: topK,
  });

  if (error) throw error;
  return data;
}
