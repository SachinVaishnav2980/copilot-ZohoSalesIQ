import { ragQuery } from "../langchain/rag.js";

export async function ragController(req, res) {
  try {
    const { q } = req.query;
    const result = await ragQuery(q);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
