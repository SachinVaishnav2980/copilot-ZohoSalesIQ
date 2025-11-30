// backend/src/scripts/syncKB.js
import fs from "fs";
import path from "path";
import crypto from "crypto";
import dotenv from "dotenv";
dotenv.config();

import { insertDocument, supabase } from "../db/supabase.js";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const kbPath = path.resolve(__dirname, "../../kb/faqs.json");

const hash = (str) =>
  crypto.createHash("md5").update(str).digest("hex");

(async () => {
  try {
    if (!fs.existsSync(kbPath)) {
      console.error("KB file not found:", kbPath);
      process.exit(1);
    }

    const raw = fs.readFileSync(kbPath, "utf8");
    const faqs = JSON.parse(raw);

    console.log("Checking KB with", faqs.length, "entries...");

    for (let item of faqs) {
      const content = `${item.q}\n\n${item.a}`;
      const contentHash = hash(content);

      // Check if exists by metadata.hash (todo: depends on how you stored)
      const { data: existing, error: selErr } = await supabase
        .from("kb_docs")
        .select("id, metadata")
        .filter("metadata->>hash", "eq", contentHash)
        .maybeSingle();

      if (selErr) {
        console.error("Supabase select error:", selErr);
        continue;
      }

      if (existing) {
        console.log("Exists (no update):", item.q);
        continue;
      }

      console.log("Adding new item:", item.q);

      await insertDocument(content, { type: item.type || "faq", hash: contentHash });

      console.log("Uploaded:", item.q);
    }

    console.log("KB sync complete.");
    process.exit(0);
  } catch (err) {
    console.error("syncKB failed:", err);
    process.exit(1);
  }
})();
