import express from "express";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

function buildSmartFallback({ prompt, bmi, category, tdee, weightKg, heightCm }) {
  const q = prompt.toLowerCase();
  const safeTdee = tdee || 2200;
  const safeBmi = bmi ? Number(bmi).toFixed(1) : "N/A";
  const safeCat = category || "General";

  let targetCalories = safeTdee;
  if (safeCat === "Underweight") targetCalories = safeTdee + 400;
  else if (safeCat === "Overweight" || safeCat === "Obese") targetCalories = Math.max(1300, safeTdee - 450);

  const proteinGrams = weightKg ? Math.round(Number(weightKg) * 1.6) : 100;

  if (q.includes("meal") || q.includes("diet") || q.includes("food") || q.includes("eat") || q.includes("snack")) {
    return [
      `Personalized Nutrition Plan (BMI ${safeBmi} — ${safeCat})`,
      `• Daily Calorie Target: ~${targetCalories} kcal/day (Maintenance: ${safeTdee} kcal)`,
      `• Protein Target: ~${proteinGrams}g/day`,
      "",
      "Sample 1-Day Meal Ideas:",
      "• Breakfast: Oats with milk/curd, chia seeds, and 2 boiled eggs or paneer bhurji",
      "• Lunch: 2 whole-wheat rotis or brown rice, 1 bowl dal/chicken/tofu, and a large mixed salad",
      "• Snack: Roasted chana, handful of almonds, or a fruit + Greek yogurt",
      "• Dinner: Grilled paneer/fish/soy chunks with sautéed vegetables and light soup",
      "",
      "(Tip: Add GEMINI_API_KEY in your environment variables to unlock full Gemini AI responses.)",
    ].join("\n");
  }

  if (q.includes("workout") || q.includes("exercise") || q.includes("gym") || q.includes("home")) {
    const focus =
      safeCat === "Underweight"
        ? "progressive strength training (3–4 days/week) with minimal cardio"
        : safeCat === "Normal Weight"
        ? "3 days strength training + 2 days moderate cardio"
        : "3 days full-body resistance training + 30–40 min brisk walking/cycling";

    return [
      `Personalized Workout Guidance (BMI ${safeBmi} — ${safeCat})`,
      `• Recommended Focus: ${focus}`,
      "",
      "Sample 30-Minute Session:",
      "• Warm-up (5 min): Arm circles, leg swings, brisk marching in place",
      "• Circuit (3 rounds, 45s work / 20s rest): Bodyweight squats, incline/regular push-ups, glute bridges, plank hold, and jumping jacks or step-backs",
      "• Cool-down (5 min): Hamstring, quad, and shoulder stretches",
      "",
      "(Tip: Add GEMINI_API_KEY in your environment variables to unlock full Gemini AI responses.)",
    ].join("\n");
  }

  return [
    `ZenFit Coach Summary for "${prompt}"`,
    `• Current Metrics: BMI ${safeBmi} (${safeCat}), ${heightCm || "--"} cm, ${weightKg || "--"} kg`,
    `• Recommended Daily Calories: ~${targetCalories} kcal/day | Protein: ~${proteinGrams}g/day`,
    "• Actionable Next Step: Pair consistent 7–8h sleep and 2.5–3L daily water intake with 3–4 weekly movement sessions.",
    "",
    "(Tip: Add GEMINI_API_KEY in your server/.env and Vercel Environment Variables to enable live Gemini AI answers.)",
  ].join("\n");
}

router.post("/coach", authenticate, async (req, res) => {
  try {
    const { prompt, bmi, category, heightCm, weightKg, tdee, age, gender } = req.body;

    if (!prompt || !prompt.trim()) {
      return res.status(400).json({ error: "Please enter a question for the AI coach." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      const reply = buildSmartFallback({ prompt: prompt.trim(), bmi, category, tdee, weightKg, heightCm });
      return res.json({ reply, provider: "zenfit-smart-fallback" });
    }

    const systemContext = [
      "You are ZenFit AI, a helpful, concise fitness and nutrition assistant.",
      `User profile: BMI=${bmi ?? "unknown"} (${category ?? "unknown"}), Height=${heightCm ?? "unknown"} cm, Weight=${weightKg ?? "unknown"} kg, Estimated TDEE=${tdee ?? "unknown"} kcal/day, Age=${age ?? "unknown"}, Gender=${gender ?? "unknown"}.`,
      "Give practical, safe, personalized advice tailored to their question and metrics. Keep the response well-structured with bullet points and under 220 words. Include a brief reminder to consult a doctor for medical conditions if relevant.",
    ].join(" ");

    const models = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
    let text = "";

    for (const model of models) {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;

      const response = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: `${systemContext}\n\nUser Question: ${prompt.trim()}` }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 450,
          },
        }),
      });

      if (!response.ok) {
        const errBody = await response.text();
        console.error(`Gemini API error (${model}):`, response.status, errBody);
        continue;
      }

      const data = await response.json();
      text =
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text)
          .filter(Boolean)
          .join("\n") || "";

      if (text) break;
    }

    if (!text) {
      const reply = buildSmartFallback({ prompt: prompt.trim(), bmi, category, tdee, weightKg, heightCm });
      return res.json({ reply, provider: "zenfit-smart-fallback" });
    }

    res.json({ reply: text, provider: "gemini" });
  } catch (err) {
    console.error("AI coach error:", err);
    res.status(500).json({ error: "Failed to generate AI response." });
  }
});

export default router;
