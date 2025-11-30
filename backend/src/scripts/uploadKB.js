// backend/src/scripts/uploadKB.js
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
dotenv.config();

import { insertDocument } from "../db/supabase.js";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const kbPath = path.resolve(__dirname, "../../kb/faqs.json");

(async () => {
  try {
    const raw = fs.readFileSync(kbPath, "utf8");
    const items = JSON.parse(raw);

    console.log("Uploading", items.length, "KB items...");

    for (const item of items) {
      const doc = `${item.q}\n\n${item.a}`;
      await insertDocument(doc, { type: item.type || "faq" });
      console.log("Uploaded:", item.q);
    }

    console.log("Done.");
    process.exit(0);
  } catch (err) {
    console.error("uploadKB failed:", err);
    process.exit(1);
  }
})();
