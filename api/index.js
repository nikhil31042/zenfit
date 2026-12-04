import app, { ensureDbInitialized } from "../server/src/index.js";

export default async function handler(req, res) {
  try {
    await ensureDbInitialized();
  } catch (err) {
    console.error("Vercel DB initialization error:", err);
    return res.status(500).json({ error: "Database connection failed." });
  }
  return app(req, res);
}
