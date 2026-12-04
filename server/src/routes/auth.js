import crypto from "crypto";
import express from "express";
import bcrypt from "bcryptjs";
import pool from "../db/pool.js";
import { authenticate, signToken } from "../middleware/auth.js";

const router = express.Router();

// Register a new user
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, age, gender } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [normalizedEmail]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(24).toString("hex");

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, verification_token, age, gender)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, email, role, is_active, is_verified, age, gender, created_at`,
      [
        name.trim(),
        normalizedEmail,
        passwordHash,
        verificationToken,
        age ? Number(age) : null,
        gender || null,
      ]
    );

    const user = result.rows[0];
    const token = signToken(user);

    res.status(201).json({
      message: "Registration successful.",
      token,
      user,
      // Returned for local/dev testing without an SMTP server
      verificationToken,
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Failed to register user." });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [normalizedEmail]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const userRow = result.rows[0];
    if (!userRow.is_active) {
      return res.status(403).json({ error: "Account is suspended. Contact an administrator." });
    }

    const valid = await bcrypt.compare(password, userRow.password_hash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const user = {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      role: userRow.role,
      is_active: userRow.is_active,
      is_verified: userRow.is_verified,
      age: userRow.age,
      gender: userRow.gender,
      created_at: userRow.created_at,
    };

    const token = signToken(user);
    res.json({ token, user });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Failed to sign in." });
  }
});

// Verify email using token
router.post("/verify-email", async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ error: "Verification token is required." });
    }

    const result = await pool.query(
      `UPDATE users
       SET is_verified = TRUE, verification_token = NULL, updated_at = NOW()
       WHERE verification_token = $1
       RETURNING id, name, email, role, is_active, is_verified`,
      [token]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: "Invalid or already used verification token." });
    }

    res.json({ message: "Email verified successfully.", user: result.rows[0] });
  } catch (err) {
    console.error("Verify email error:", err);
    res.status(500).json({ error: "Failed to verify email." });
  }
});

// Request password reset
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const result = await pool.query("SELECT id FROM users WHERE email = $1", [normalizedEmail]);

    if (result.rows.length === 0) {
      return res.json({
        message: "If an account exists with that email, a reset token has been generated.",
      });
    }

    const resetToken = crypto.randomBytes(20).toString("hex");
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await pool.query(
      `UPDATE users SET reset_token = $1, reset_token_expires = $2, updated_at = NOW() WHERE id = $3`,
      [resetToken, expires, result.rows[0].id]
    );

    res.json({
      message: "Password reset token generated.",
      // Returned for local/dev testing without an SMTP server
      resetToken,
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ error: "Failed to process password reset request." });
  }
});

// Reset password using token
router.post("/reset-password", async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ error: "Reset token and new password are required." });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const result = await pool.query(
      `SELECT id FROM users WHERE reset_token = $1 AND reset_token_expires > NOW()`,
      [token]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: "Invalid or expired reset token." });
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await pool.query(
      `UPDATE users
       SET password_hash = $1, reset_token = NULL, reset_token_expires = NULL, updated_at = NOW()
       WHERE id = $2`,
      [hash, result.rows[0].id]
    );

    res.json({ message: "Password has been reset successfully. You can now log in." });
  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({ error: "Failed to reset password." });
  }
});

// Get current authenticated user
router.get("/me", authenticate, (req, res) => {
  res.json({ user: req.user });
});

// Update profile
router.put("/profile", authenticate, async (req, res) => {
  try {
    const { name, age, gender } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Name cannot be empty." });
    }

    const result = await pool.query(
      `UPDATE users
       SET name = $1, age = $2, gender = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING id, name, email, role, is_active, is_verified, age, gender, created_at`,
      [name.trim(), age ? Number(age) : null, gender || null, req.user.id]
    );

    res.json({ message: "Profile updated.", user: result.rows[0] });
  } catch (err) {
    console.error("Profile update error:", err);
    res.status(500).json({ error: "Failed to update profile." });
  }
});

// Change password while logged in
router.put("/change-password", authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Current and new passwords are required." });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: "New password must be at least 6 characters." });
    }

    const userRes = await pool.query("SELECT password_hash FROM users WHERE id = $1", [req.user.id]);
    const valid = await bcrypt.compare(currentPassword, userRes.rows[0].password_hash);
    if (!valid) {
      return res.status(400).json({ error: "Current password is incorrect." });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await pool.query("UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2", [
      newHash,
      req.user.id,
    ]);

    res.json({ message: "Password changed successfully." });
  } catch (err) {
    console.error("Change password error:", err);
    res.status(500).json({ error: "Failed to change password." });
  }
});

export default router;
