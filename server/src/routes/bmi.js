import express from "express";
import pool from "../db/pool.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

function classifyBmi(bmi) {
  if (bmi < 18.5) return { key: "underweight", label: "Underweight" };
  if (bmi < 25) return { key: "normal", label: "Normal Weight" };
  if (bmi < 30) return { key: "overweight", label: "Overweight" };
  return { key: "obese", label: "Obese" };
}

// Public or authenticated recommendations by category_key
router.get("/recommendations/:categoryKey", async (req, res) => {
  try {
    const { categoryKey } = req.params;
    const allowed = ["underweight", "normal", "overweight", "obese"];
    if (!allowed.includes(categoryKey)) {
      return res.status(400).json({ error: "Invalid BMI category key." });
    }

    const result = await pool.query(
      "SELECT id, category_key, section, title, tips FROM recommendations WHERE category_key = $1 ORDER BY id ASC",
      [categoryKey]
    );

    res.json({ recommendations: result.rows });
  } catch (err) {
    console.error("Recommendations error:", err);
    res.status(500).json({ error: "Failed to load recommendations." });
  }
});

// Get logged-in user's BMI check-in history
router.get("/history", authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, height_cm, weight_kg, bmi, category, tdee, created_at
       FROM bmi_records
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT 50`,
      [req.user.id]
    );
    res.json({ records: result.rows });
  } catch (err) {
    console.error("History fetch error:", err);
    res.status(500).json({ error: "Failed to load BMI history." });
  }
});

// Save a new BMI check-in
router.post("/history", authenticate, async (req, res) => {
  try {
    const { heightCm, weightKg, tdee } = req.body;
    const h = parseFloat(heightCm);
    const w = parseFloat(weightKg);

    if (!Number.isFinite(h) || !Number.isFinite(w) || h < 50 || h > 270 || w < 20 || w > 350) {
      return res.status(400).json({ error: "Invalid height or weight values." });
    }

    const heightM = h / 100;
    const bmi = Math.round((w / (heightM * heightM)) * 10) / 10;
    const cat = classifyBmi(bmi);

    const result = await pool.query(
      `INSERT INTO bmi_records (user_id, height_cm, weight_kg, bmi, category, tdee)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, height_cm, weight_kg, bmi, category, tdee, created_at`,
      [req.user.id, h.toFixed(1), w.toFixed(1), bmi.toFixed(1), cat.label, tdee ? Math.round(tdee) : null]
    );

    res.status(201).json({ record: result.rows[0] });
  } catch (err) {
    console.error("Save BMI error:", err);
    res.status(500).json({ error: "Failed to save BMI record." });
  }
});

// Delete a specific BMI check-in owned by the user
router.delete("/history/:id", authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      "DELETE FROM bmi_records WHERE id = $1 AND user_id = $2 RETURNING id",
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Record not found." });
    }

    res.json({ message: "Record deleted." });
  } catch (err) {
    console.error("Delete BMI error:", err);
    res.status(500).json({ error: "Failed to delete BMI record." });
  }
});

export default router;
