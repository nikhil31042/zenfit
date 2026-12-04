import express from "express";
import pool from "../db/pool.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = express.Router();

// All admin routes require authentication + admin role
router.use(authenticate, requireAdmin);

// Dashboard overview stats
router.get("/stats", async (req, res) => {
  try {
    const [usersCount, activeCount, recordsCount, categoryDist, recentUsers] = await Promise.all([
      pool.query("SELECT COUNT(*)::int AS total FROM users"),
      pool.query("SELECT COUNT(*)::int AS total FROM users WHERE is_active = TRUE"),
      pool.query("SELECT COUNT(*)::int AS total FROM bmi_records"),
      pool.query(
        `SELECT category, COUNT(*)::int AS count
         FROM bmi_records
         GROUP BY category
         ORDER BY count DESC`
      ),
      pool.query(
        `SELECT id, name, email, role, is_active, is_verified, created_at
         FROM users
         ORDER BY created_at DESC
         LIMIT 5`
      ),
    ]);

    res.json({
      stats: {
        totalUsers: usersCount.rows[0].total,
        activeUsers: activeCount.rows[0].total,
        totalCheckins: recordsCount.rows[0].total,
        categoryDistribution: categoryDist.rows,
        recentUsers: recentUsers.rows,
      },
    });
  } catch (err) {
    console.error("Admin stats error:", err);
    res.status(500).json({ error: "Failed to load admin statistics." });
  }
});

// List & search users
router.get("/users", async (req, res) => {
  try {
    const search = (req.query.q || "").trim();
    let result;

    if (search) {
      result = await pool.query(
        `SELECT u.id, u.name, u.email, u.role, u.is_active, u.is_verified, u.created_at,
                COUNT(b.id)::int AS checkin_count
         FROM users u
         LEFT JOIN bmi_records b ON b.user_id = u.id
         WHERE u.name ILIKE $1 OR u.email ILIKE $1
         GROUP BY u.id
         ORDER BY u.created_at DESC`,
        [`%${search}%`]
      );
    } else {
      result = await pool.query(
        `SELECT u.id, u.name, u.email, u.role, u.is_active, u.is_verified, u.created_at,
                COUNT(b.id)::int AS checkin_count
         FROM users u
         LEFT JOIN bmi_records b ON b.user_id = u.id
         GROUP BY u.id
         ORDER BY u.created_at DESC`
      );
    }

    res.json({ users: result.rows });
  } catch (err) {
    console.error("Admin users error:", err);
    res.status(500).json({ error: "Failed to load users." });
  }
});

// Update user role or active status
router.patch("/users/:id", async (req, res) => {
  try {
    const targetId = Number(req.params.id);
    const { role, is_active, is_verified } = req.body;

    if (targetId === req.user.id && is_active === false) {
      return res.status(400).json({ error: "You cannot suspend your own admin account." });
    }
    if (targetId === req.user.id && role && role !== "admin") {
      return res.status(400).json({ error: "You cannot demote your own admin account." });
    }

    const existing = await pool.query("SELECT * FROM users WHERE id = $1", [targetId]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }

    const current = existing.rows[0];
    const nextRole = role && ["user", "admin"].includes(role) ? role : current.role;
    const nextActive = typeof is_active === "boolean" ? is_active : current.is_active;
    const nextVerified = typeof is_verified === "boolean" ? is_verified : current.is_verified;

    const updated = await pool.query(
      `UPDATE users
       SET role = $1, is_active = $2, is_verified = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING id, name, email, role, is_active, is_verified, created_at`,
      [nextRole, nextActive, nextVerified, targetId]
    );

    res.json({ user: updated.rows[0] });
  } catch (err) {
    console.error("Admin update user error:", err);
    res.status(500).json({ error: "Failed to update user." });
  }
});

// Delete user
router.delete("/users/:id", async (req, res) => {
  try {
    const targetId = Number(req.params.id);
    if (targetId === req.user.id) {
      return res.status(400).json({ error: "You cannot delete your own admin account." });
    }

    const result = await pool.query("DELETE FROM users WHERE id = $1 RETURNING id", [targetId]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }

    res.json({ message: "User deleted." });
  } catch (err) {
    console.error("Admin delete user error:", err);
    res.status(500).json({ error: "Failed to delete user." });
  }
});

// View recent BMI records across all users
router.get("/records", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.id, b.height_cm, b.weight_kg, b.bmi, b.category, b.tdee, b.created_at,
              u.name AS user_name, u.email AS user_email
       FROM bmi_records b
       JOIN users u ON u.id = b.user_id
       ORDER BY b.created_at DESC
       LIMIT 50`
    );
    res.json({ records: result.rows });
  } catch (err) {
    console.error("Admin records error:", err);
    res.status(500).json({ error: "Failed to load BMI records." });
  }
});

// List all recommendations
router.get("/recommendations", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, category_key, section, title, tips FROM recommendations ORDER BY category_key, section, id"
    );
    res.json({ recommendations: result.rows });
  } catch (err) {
    console.error("Admin recommendations list error:", err);
    res.status(500).json({ error: "Failed to load recommendations." });
  }
});

// Create a recommendation card
router.post("/recommendations", async (req, res) => {
  try {
    const { category_key, section, title, tips } = req.body;
    if (!category_key || !section || !title || !Array.isArray(tips) || tips.length === 0) {
      return res.status(400).json({ error: "Category, section, title, and at least one tip are required." });
    }

    const result = await pool.query(
      `INSERT INTO recommendations (category_key, section, title, tips)
       VALUES ($1, $2, $3, $4::jsonb)
       RETURNING id, category_key, section, title, tips`,
      [category_key, section, title.trim(), JSON.stringify(tips)]
    );

    res.status(201).json({ recommendation: result.rows[0] });
  } catch (err) {
    console.error("Admin create recommendation error:", err);
    res.status(500).json({ error: "Failed to create recommendation." });
  }
});

// Delete a recommendation card
router.delete("/recommendations/:id", async (req, res) => {
  try {
    const result = await pool.query("DELETE FROM recommendations WHERE id = $1 RETURNING id", [
      req.params.id,
    ]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Recommendation not found." });
    }
    res.json({ message: "Recommendation deleted." });
  } catch (err) {
    console.error("Admin delete recommendation error:", err);
    res.status(500).json({ error: "Failed to delete recommendation." });
  }
});

export default router;
