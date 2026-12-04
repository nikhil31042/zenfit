import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import pool from "./pool.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_RECOMMENDATIONS = [
  {
    category_key: "underweight",
    section: "diet",
    title: "Calorie & Macro Strategy",
    tips: [
      "Aim for a daily surplus of 300–500 kcal above maintenance.",
      "Target 1.6–2.0 g of protein per kg of body weight daily.",
      "Include healthy fats (nuts, peanut butter, olive oil, avocado) to boost calories.",
    ],
  },
  {
    category_key: "underweight",
    section: "workout",
    title: "Strength Focus (3–4 Days/Week)",
    tips: [
      "Prioritize compound lifts: squats, push-ups/bench press, rows, and overhead press.",
      "Train in the 6–12 rep range for 3–4 sets per exercise.",
      "Keep cardio light (15–20 min brisk walking) to preserve your calorie surplus.",
    ],
  },
  {
    category_key: "underweight",
    section: "habits",
    title: "Recovery & Consistency",
    tips: [
      "Eat 5–6 smaller, nutrient-dense meals across the day.",
      "Prioritize 7.5–9 hours of sleep for muscle recovery and growth.",
    ],
  },
  {
    category_key: "normal",
    section: "diet",
    title: "Balanced Maintenance",
    tips: [
      "Eat near maintenance calories with 1.4–1.8 g/kg protein.",
      "Fill half your plate with vegetables, one-quarter lean protein, and one-quarter complex carbs.",
      "Drink 2.5–3.5 L of water daily.",
    ],
  },
  {
    category_key: "normal",
    section: "workout",
    title: "Weekly Training Split",
    tips: [
      "3 days of strength training (full-body or upper/lower split).",
      "2 days of moderate cardio (30–40 min running, cycling, or swimming).",
      "Target 7,500–10,000 steps per day.",
    ],
  },
  {
    category_key: "normal",
    section: "habits",
    title: "Long-Term Wellness",
    tips: [
      "Check in with your BMI and waist measurement every 2–4 weeks.",
      "Get 7–8 hours of quality sleep nightly.",
    ],
  },
  {
    category_key: "overweight",
    section: "diet",
    title: "Moderate Calorie Deficit",
    tips: [
      "Reduce daily intake by 350–500 kcal below maintenance for steady fat loss.",
      "Prioritize high-protein foods (1.6 g/kg) and fiber-rich salads to stay full.",
      "Cut liquid calories like sugary sodas and packaged juices.",
    ],
  },
  {
    category_key: "overweight",
    section: "workout",
    title: "Strength + Cardio Combo",
    tips: [
      "Strength train 3 days/week to protect lean muscle and metabolism.",
      "Add 3–4 days/week of brisk walking, cycling, or swimming (30–45 min).",
      "Walk 10–15 minutes after meals to aid digestion and blood sugar.",
    ],
  },
  {
    category_key: "overweight",
    section: "habits",
    title: "Sustainable Tracking",
    tips: [
      "Track weekly averages rather than worrying about daily water fluctuations.",
      "Aim for 7–8 hours of sleep to keep hunger hormones balanced.",
    ],
  },
  {
    category_key: "obese",
    section: "diet",
    title: "Structured, Gentle Deficit",
    tips: [
      "Start with a 400–500 kcal daily deficit—avoid extreme crash diets.",
      "Center every meal around lean protein and high-fiber vegetables.",
      "Choose grilled or steamed foods over deep-fried options.",
    ],
  },
  {
    category_key: "obese",
    section: "workout",
    title: "Low-Impact Movement",
    tips: [
      "Start with joint-friendly cardio: walking, stationary cycling, or swimming (15–20 min/day).",
      "Add 2–3 days/week of beginner resistance training (chair squats, wall push-ups, bands).",
    ],
  },
  {
    category_key: "obese",
    section: "habits",
    title: "Step-by-Step Milestones",
    tips: [
      "Focus on small, achievable milestones (such as 5% initial weight reduction).",
      "Consult a healthcare professional for personalized metabolic guidance.",
    ],
  },
];

export async function initializeDatabase() {
  const schemaPath = path.join(__dirname, "schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");
  await pool.query(schemaSql);

  // Seed default admin if missing
  const adminEmail = process.env.ADMIN_EMAIL || "admin@zenfit.app";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123";
  const existingAdmin = await pool.query("SELECT id FROM users WHERE email = $1", [adminEmail]);

  if (existingAdmin.rows.length === 0) {
    const hash = await bcrypt.hash(adminPassword, 10);
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role, is_active, is_verified)
       VALUES ($1, $2, $3, 'admin', TRUE, TRUE)`,
      ["ZenFit Admin", adminEmail, hash]
    );
    console.log(`Seeded default admin account: ${adminEmail}`);
  }

  // Seed default recommendations if table is empty
  const recCount = await pool.query("SELECT COUNT(*)::int AS count FROM recommendations");
  if (recCount.rows[0].count === 0) {
    for (const rec of DEFAULT_RECOMMENDATIONS) {
      await pool.query(
        `INSERT INTO recommendations (category_key, section, title, tips)
         VALUES ($1, $2, $3, $4::jsonb)`,
        [rec.category_key, rec.section, rec.title, JSON.stringify(rec.tips)]
      );
    }
    console.log("Seeded default fitness & diet recommendations.");
  }
}

// Allow running directly via `npm run db:init`
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  initializeDatabase()
    .then(() => {
      console.log("Database initialized successfully.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Database initialization failed:", err);
      process.exit(1);
    });
}
