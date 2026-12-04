/**
 * ZenFit — BMI & Fitness Tracker
 * Core calculation, personalized recommendation engine, and local progress tracking.
 */

const STORAGE_KEYS = {
  HISTORY: "zenfit_bmi_history_v1",
  THEME: "zenfit_theme_v1",
};

const CATEGORIES = {
  UNDERWEIGHT: {
    key: "underweight",
    label: "Underweight",
    badgeClass: "badge-under",
    summary: "Below the standard healthy weight range",
    goal: "Healthy Weight Gain",
  },
  NORMAL: {
    key: "normal",
    label: "Normal Weight",
    badgeClass: "badge-normal",
    summary: "Within the standard healthy weight range",
    goal: "Maintain & Tone",
  },
  OVERWEIGHT: {
    key: "overweight",
    label: "Overweight",
    badgeClass: "badge-over",
    summary: "Above the standard healthy weight range",
    goal: "Steady Fat Loss",
  },
  OBESE: {
    key: "obese",
    label: "Obese",
    badgeClass: "badge-obese",
    summary: "Significantly above the healthy weight range",
    goal: "Sustainable Weight Loss",
  },
};

const RECOMMENDATIONS = {
  underweight: {
    banner:
      "Focus on a clean calorie surplus (+300 to +500 kcal/day) paired with progressive strength training to build lean muscle mass rather than just adding fat.",
    diet: [
      {
        title: "Calorie & Macro Strategy",
        items: [
          "Aim for a daily surplus of 300–500 kcal above maintenance.",
          "Target 1.6–2.0 g of protein per kg of body weight daily.",
          "Include healthy fats (nuts, peanut butter, olive oil, avocado) to boost calories easily.",
        ],
      },
      {
        title: "Smart Meal Ideas",
        items: [
          "Breakfast: Oats cooked in whole milk with banana, chia seeds, and peanut butter.",
          "Lunch/Dinner: Rice or whole-wheat rotis with paneer, eggs, chicken, or lentils.",
          "Snacks: Homemade trail mix, Greek yogurt with honey, or a banana-oats smoothie.",
        ],
      },
      {
        title: "Eating Habits",
        items: [
          "Eat 5–6 smaller, nutrient-dense meals instead of 2–3 large ones.",
          "Drink calorie-rich smoothies between meals rather than filling up on water right before eating.",
          "Avoid empty-calorie junk foods that spike sugar without building strength.",
        ],
      },
    ],
    workout: [
      {
        title: "Strength Focus (3–4 Days/Week)",
        items: [
          "Prioritize compound lifts: squats, push-ups/bench press, rows, overhead press, and deadlifts.",
          "Train in the 6–12 rep range for 3–4 sets per exercise.",
          "Track your lifts and gradually increase weight or reps every week (progressive overload).",
        ],
      },
      {
        title: "Cardio Balance",
        items: [
          "Keep cardio light (1–2 sessions of 15–20 min brisk walking or cycling) for heart health.",
          "Avoid excessive high-intensity cardio that burns off your calorie surplus.",
        ],
      },
      {
        title: "Recovery & Growth",
        items: [
          "Rest at least 48 hours before training the same muscle group again.",
          "Muscles grow during rest—prioritize 7.5–9 hours of sleep each night.",
        ],
      },
    ],
    habits: [
      {
        title: "Consistency Tracking",
        items: [
          "Weigh yourself once a week on the same morning under similar conditions.",
          "Aim for a steady gain of 0.25–0.5 kg per week.",
        ],
      },
      {
        title: "Hydration & Micronutrients",
        items: [
          "Drink 2.5–3 L of water daily, mostly between meals.",
          "Include colorful vegetables and fruits to support digestion and recovery.",
        ],
      },
      {
        title: "Stress & Sleep",
        items: [
          "Keep a consistent sleep schedule to optimize growth hormone and appetite regulation.",
          "Practice 5–10 minutes of stretching or deep breathing after workouts.",
        ],
      },
    ],
  },

  normal: {
    banner:
      "You are in a healthy BMI range! Focus on balanced nutrition around maintenance calories and a mix of resistance training and cardio to improve body composition.",
    diet: [
      {
        title: "Balanced Maintenance",
        items: [
          "Eat near your estimated daily maintenance calories to keep weight stable.",
          "Follow the 80/20 rule: 80% whole, minimally processed foods and 20% flexibility.",
          "Keep protein steady at 1.4–1.8 g/kg to support lean muscle tone.",
        ],
      },
      {
        title: "Plate Composition",
        items: [
          "Fill half your plate with fiber-rich vegetables and salads.",
          "Reserve one-quarter for lean protein (dal, paneer, eggs, fish, tofu, chicken).",
          "Use the remaining quarter for complex carbs (brown rice, quinoa, oats, whole wheat).",
        ],
      },
      {
        title: "Smart Hydration",
        items: [
          "Drink 2.5–3.5 L of water daily, adjusting for workout sweat.",
          "Limit sugary sodas and packaged juices to occasional treats.",
        ],
      },
    ],
    workout: [
      {
        title: "Weekly Training Split",
        items: [
          "3 days of strength training (full-body or upper/lower split) to build tone and bone density.",
          "2 days of moderate cardio (running, cycling, swimming, or sports) for 30–40 minutes.",
        ],
      },
      {
        title: "Mobility & Core",
        items: [
          "Add 10 minutes of core work (planks, bird-dogs, hanging knee raises) twice a week.",
          "Include dynamic warm-ups before lifting and static stretching afterward.",
        ],
      },
      {
        title: "Active Lifestyle",
        items: [
          "Target 7,500–10,000 steps per day outside of formal workouts.",
          "Take short 5-minute movement breaks every hour if you sit at a desk.",
        ],
      },
    ],
    habits: [
      {
        title: "Long-Term Maintenance",
        items: [
          "Check in with your BMI and waist measurement once every 2–4 weeks.",
          "Focus on performance goals (stronger lifts, faster 5K) rather than scale weight alone.",
        ],
      },
      {
        title: "Sleep & Recovery",
        items: [
          "Get 7–8 hours of quality sleep to keep energy and metabolism sharp.",
          "Avoid heavy meals right before bedtime for better sleep quality.",
        ],
      },
      {
        title: "Mindful Eating",
        items: [
          "Eat slowly without screens so you naturally recognize fullness cues.",
          "Plan healthy snacks ahead for busy study or work days.",
        ],
      },
    ],
  },

  overweight: {
    banner:
      "Aim for a sustainable calorie deficit (-350 to -500 kcal/day) combined with high-protein meals and regular resistance + cardio workouts to lose fat while preserving muscle.",
    diet: [
      {
        title: "Moderate Calorie Deficit",
        items: [
          "Reduce daily intake by 350–500 kcal below maintenance for steady fat loss (0.4–0.6 kg/week).",
          "Prioritize high-protein foods (1.6 g/kg) so you stay full longer and protect lean muscle.",
          "Swap refined carbs and fried snacks for whole grains, sprouts, and roasted alternatives.",
        ],
      },
      {
        title: "High-Volume, Low-Calorie Foods",
        items: [
          "Start lunch and dinner with a bowl of vegetable soup or fresh salad.",
          "Use spices, lemon, and herbs for flavor instead of heavy cream or excess oil.",
          "Choose whole fruits over fruit juices to get natural fiber.",
        ],
      },
      {
        title: "Portion & Beverage Control",
        items: [
          "Cut liquid calories: replace sugary tea/coffee and sodas with water, black coffee, or green tea.",
          "Measure cooking oils (1–2 teaspoons per meal) as they are very calorie-dense.",
        ],
      },
    ],
    workout: [
      {
        title: "Strength + Cardio Combo",
        items: [
          "Strength train 3 days/week using full-body routines to keep metabolism active.",
          "Add 3–4 days/week of brisk walking, cycling, or swimming (30–45 minutes).",
        ],
      },
      {
        title: "Daily NEAT Boost",
        items: [
          "Build up to 8,000–10,000 daily steps—take stairs and walk after meals for 10–15 minutes.",
          "Post-meal walks also help regulate blood sugar levels.",
        ],
      },
      {
        title: "Joint-Friendly Progression",
        items: [
          "Warm up joints thoroughly for 5–8 minutes before every session.",
          "Increase workout intensity gradually rather than jumping into extreme HIIT.",
        ],
      },
    ],
    habits: [
      {
        title: "Sustainable Tracking",
        items: [
          "Log your weight weekly and look at the 4-week trend—daily fluctuations are normal water weight.",
          "Avoid crash diets; slow, steady habits keep the weight off permanently.",
        ],
      },
      {
        title: "Sleep & Cravings",
        items: [
          "Sleep under 6 hours increases hunger hormones—aim for 7–8 hours nightly.",
          "Keep tempting ultra-processed snacks out of immediate reach.",
        ],
      },
      {
        title: "Hydration Cue",
        items: [
          "Drink a full glass of water 15 minutes before meals to curb overeating.",
          "Target 3+ liters of water throughout the day.",
        ],
      },
    ],
  },

  obese: {
    banner:
      "Focus on gentle, sustainable lifestyle shifts: a structured calorie deficit, protein-rich whole foods, and low-impact daily movement that protects your joints.",
    diet: [
      {
        title: "Structured, Gentle Deficit",
        items: [
          "Start with a 400–500 kcal daily deficit—avoid extreme starvation diets that cause burnout.",
          "Center every meal around lean protein and high-fiber vegetables for maximum satiety.",
          "Pre-plan meals to reduce impulsive fast-food or late-night ordering.",
        ],
      },
      {
        title: "Smart Swaps",
        items: [
          "Replace sugary drinks and desserts with sparkling water, infused water, or fresh fruit.",
          "Choose grilled, steamed, or air-fried preparations over deep-fried foods.",
          "Use smaller plates to naturally moderate portion sizes without feeling deprived.",
        ],
      },
      {
        title: "Medical & Nutrition Support",
        items: [
          "Consider consulting a registered dietitian or physician for a personalized metabolic check.",
          "Monitor blood pressure, blood sugar, and energy levels as you progress.",
        ],
      },
    ],
    workout: [
      {
        title: "Low-Impact Cardio First",
        items: [
          "Start with joint-friendly movement: brisk walking, stationary cycling, water aerobics, or elliptical.",
          "Begin with 15–20 minutes a day and add 5 minutes each week as stamina improves.",
        ],
      },
      {
        title: "Beginner Resistance Training",
        items: [
          "Do 2–3 days/week of controlled strength work (wall/incline push-ups, chair squats, resistance bands).",
          "Building muscle improves insulin sensitivity and makes everyday movement easier.",
        ],
      },
      {
        title: "Mobility & Safety",
        items: [
          "Wear supportive footwear and stop immediately if you feel sharp joint pain.",
          "Celebrate consistency—showing up 4–5 days a week matters more than speed.",
        ],
      },
    ],
    habits: [
      {
        title: "Step-by-Step Milestones",
        items: [
          "Set small, achievable goals (e.g., losing 5% of starting weight first) to see major health gains.",
          "Save weekly check-ins in ZenFit to visualize your downward trend.",
        ],
      },
      {
        title: "Environment & Routine",
        items: [
          "Keep healthy, ready-to-eat options (washed fruit, boiled eggs, roasted chickpeas) visible.",
          "Set a fixed kitchen closing time 2–3 hours before sleep.",
        ],
      },
      {
        title: "Support & Recovery",
        items: [
          "Prioritize 7–8 hours of sleep and manage stress through walking or breathing exercises.",
          "Partner with a friend or family member for accountability walks.",
        ],
      },
    ],
  },
};

// State
let currentUnit = "metric";
let lastCalculated = null;

// DOM Elements
const unitButtons = document.querySelectorAll(".unit-btn");
const metricInputs = document.getElementById("metricInputs");
const imperialInputs = document.getElementById("imperialInputs");

const heightCmInput = document.getElementById("heightCm");
const heightCmRange = document.getElementById("heightCmRange");
const heightCmDisplay = document.getElementById("heightCmDisplay");

const weightKgInput = document.getElementById("weightKg");
const weightKgRange = document.getElementById("weightKgRange");
const weightKgDisplay = document.getElementById("weightKgDisplay");

const heightFtInput = document.getElementById("heightFt");
const heightInInput = document.getElementById("heightIn");
const weightLbsInput = document.getElementById("weightLbs");
const weightLbsRange = document.getElementById("weightLbsRange");
const weightLbsDisplay = document.getElementById("weightLbsDisplay");

const ageInput = document.getElementById("age");
const genderInput = document.getElementById("gender");
const activityInput = document.getElementById("activityLevel");

const bmiForm = document.getElementById("bmiForm");
const formError = document.getElementById("formError");
const saveHistoryBtn = document.getElementById("saveHistoryBtn");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

const bmiValueEl = document.getElementById("bmiValue");
const bmiSummaryEl = document.getElementById("bmiSummary");
const categoryBadgeEl = document.getElementById("categoryBadge");
const gaugeMarkerEl = document.getElementById("gaugeMarker");
const healthyRangeEl = document.getElementById("healthyRange");
const tdeeValueEl = document.getElementById("tdeeValue");
const goalActionEl = document.getElementById("goalAction");

const recSubtitleEl = document.getElementById("recSubtitle");
const recBannerEl = document.getElementById("recBanner");
const dietGridEl = document.getElementById("dietGrid");
const workoutGridEl = document.getElementById("workoutGrid");
const habitsGridEl = document.getElementById("habitsGrid");

const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

const historyEmptyEl = document.getElementById("historyEmpty");
const historyContentEl = document.getElementById("historyContent");
const historyTableBody = document.getElementById("historyTableBody");
const bmiChartCanvas = document.getElementById("bmiChart");

const themeToggleBtn = document.getElementById("themeToggle");
const themeIconEl = document.getElementById("themeIcon");

// ---------- Theme Handling ----------
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeIconEl.textContent = theme === "dark" ? "☀️" : "🌙";
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
  renderHistoryChart(loadHistory());
}

function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.THEME);
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"));
}

themeToggleBtn.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

// ---------- Unit & Slider Sync ----------
function syncMetricDisplays() {
  heightCmDisplay.textContent = `${heightCmInput.value} cm`;
  weightKgDisplay.textContent = `${weightKgInput.value} kg`;
}

function syncImperialDisplays() {
  weightLbsDisplay.textContent = `${weightLbsInput.value} lbs`;
}

heightCmRange.addEventListener("input", () => {
  heightCmInput.value = heightCmRange.value;
  syncMetricDisplays();
  calculateAndRender();
});

heightCmInput.addEventListener("input", () => {
  if (heightCmInput.value) {
    heightCmRange.value = Math.min(240, Math.max(100, Number(heightCmInput.value)));
  }
  syncMetricDisplays();
  calculateAndRender();
});

weightKgRange.addEventListener("input", () => {
  weightKgInput.value = weightKgRange.value;
  syncMetricDisplays();
  calculateAndRender();
});

weightKgInput.addEventListener("input", () => {
  if (weightKgInput.value) {
    weightKgRange.value = Math.min(200, Math.max(30, Number(weightKgInput.value)));
  }
  syncMetricDisplays();
  calculateAndRender();
});

weightLbsRange.addEventListener("input", () => {
  weightLbsInput.value = weightLbsRange.value;
  syncImperialDisplays();
  calculateAndRender();
});

weightLbsInput.addEventListener("input", () => {
  if (weightLbsInput.value) {
    weightLbsRange.value = Math.min(440, Math.max(66, Number(weightLbsInput.value)));
  }
  syncImperialDisplays();
  calculateAndRender();
});

[heightFtInput, heightInInput, ageInput, genderInput, activityInput].forEach((el) => {
  el.addEventListener("input", calculateAndRender);
  el.addEventListener("change", calculateAndRender);
});

unitButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetUnit = btn.dataset.unit;
    if (targetUnit === currentUnit) return;

    unitButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    if (targetUnit === "imperial") {
      // Convert current metric values to imperial
      const cm = parseFloat(heightCmInput.value) || 172;
      const kg = parseFloat(weightKgInput.value) || 68;
      const totalInches = cm / 2.54;
      const ft = Math.floor(totalInches / 12);
      const inches = Math.round((totalInches % 12) * 2) / 2;
      const lbs = Math.round(kg * 2.20462);

      heightFtInput.value = ft;
      heightInInput.value = inches;
      weightLbsInput.value = lbs;
      weightLbsRange.value = Math.min(440, Math.max(66, lbs));
      syncImperialDisplays();

      metricInputs.classList.add("hidden");
      imperialInputs.classList.remove("hidden");
    } else {
      // Convert current imperial values to metric
      const ft = parseFloat(heightFtInput.value) || 5;
      const inches = parseFloat(heightInInput.value) || 8;
      const lbs = parseFloat(weightLbsInput.value) || 150;
      const cm = Math.round((ft * 12 + inches) * 2.54);
      const kg = Math.round((lbs / 2.20462) * 10) / 10;

      heightCmInput.value = cm;
      heightCmRange.value = Math.min(240, Math.max(100, cm));
      weightKgInput.value = kg;
      weightKgRange.value = Math.min(200, Math.max(30, kg));
      syncMetricDisplays();

      imperialInputs.classList.add("hidden");
      metricInputs.classList.remove("hidden");
    }

    currentUnit = targetUnit;
    calculateAndRender();
  });
});

// ---------- Core Calculation ----------
function getMetricsInMetric() {
  let heightCm;
  let weightKg;

  if (currentUnit === "metric") {
    heightCm = parseFloat(heightCmInput.value);
    weightKg = parseFloat(weightKgInput.value);
  } else {
    const ft = parseFloat(heightFtInput.value);
    const inches = parseFloat(heightInInput.value) || 0;
    const lbs = parseFloat(weightLbsInput.value);
    heightCm = (ft * 12 + inches) * 2.54;
    weightKg = lbs / 2.20462;
  }

  const age = parseInt(ageInput.value, 10) || 22;
  const gender = genderInput.value;
  const activity = parseFloat(activityInput.value) || 1.55;

  return { heightCm, weightKg, age, gender, activity };
}

function classifyBMI(bmi) {
  if (bmi < 18.5) return CATEGORIES.UNDERWEIGHT;
  if (bmi < 25) return CATEGORIES.NORMAL;
  if (bmi < 30) return CATEGORIES.OVERWEIGHT;
  return CATEGORIES.OBESE;
}

function calculateGaugePercent(bmi) {
  // Map BMI 15..40 onto 0%..100% matching segment widths:
  // 15-18.5 (14%), 18.5-25 (26%), 25-30 (20%), 30-40 (40%)
  const clamped = Math.min(40, Math.max(15, bmi));
  if (clamped < 18.5) {
    return ((clamped - 15) / (18.5 - 15)) * 14;
  }
  if (clamped < 25) {
    return 14 + ((clamped - 18.5) / (25 - 18.5)) * 26;
  }
  if (clamped < 30) {
    return 40 + ((clamped - 25) / (30 - 25)) * 20;
  }
  return 60 + ((clamped - 30) / (40 - 30)) * 40;
}

function calculateTDEE(weightKg, heightCm, age, gender, activity) {
  // Mifflin-St Jeor Equation
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const bmr = gender === "male" ? base + 5 : base - 161;
  return Math.round(bmr * activity);
}

function renderRecommendations(category, tdee) {
  const rec = RECOMMENDATIONS[category.key];
  recSubtitleEl.textContent = `Tailored for ${category.label} (Est. maintenance: ${tdee.toLocaleString()} kcal/day)`;
  recBannerEl.innerHTML = `<strong>${category.label} Focus:</strong> ${rec.banner}`;

  const renderCards = (container, cards) => {
    container.innerHTML = cards
      .map(
        (card) => `
        <div class="rec-item">
          <h3>${card.title}</h3>
          <ul>
            ${card.items.map((item) => `<li>${item}</li>`).join("")}
          </ul>
        </div>
      `
      )
      .join("");
  };

  renderCards(dietGridEl, rec.diet);
  renderCards(workoutGridEl, rec.workout);
  renderCards(habitsGridEl, rec.habits);
}

function calculateAndRender() {
  const { heightCm, weightKg, age, gender, activity } = getMetricsInMetric();

  if (
    !Number.isFinite(heightCm) ||
    !Number.isFinite(weightKg) ||
    heightCm < 50 ||
    heightCm > 270 ||
    weightKg < 20 ||
    weightKg > 350
  ) {
    formError.textContent = "Please enter a valid height (50–270 cm) and weight (20–350 kg).";
    formError.classList.remove("hidden");
    return false;
  }

  formError.classList.add("hidden");

  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  const bmiRounded = Math.round(bmi * 10) / 10;
  const category = classifyBMI(bmi);

  const minHealthyKg = Math.round(18.5 * heightM * heightM * 10) / 10;
  const maxHealthyKg = Math.round(24.9 * heightM * heightM * 10) / 10;
  const tdee = calculateTDEE(weightKg, heightCm, age, gender, activity);

  // Update Result Card
  bmiValueEl.textContent = bmiRounded.toFixed(1);
  bmiSummaryEl.textContent = category.summary;
  categoryBadgeEl.textContent = category.label;
  categoryBadgeEl.className = `badge ${category.badgeClass}`;
  gaugeMarkerEl.style.left = `${calculateGaugePercent(bmi)}%`;

  if (currentUnit === "metric") {
    healthyRangeEl.textContent = `${minHealthyKg} – ${maxHealthyKg} kg`;
  } else {
    const minLbs = Math.round(minHealthyKg * 2.20462);
    const maxLbs = Math.round(maxHealthyKg * 2.20462);
    healthyRangeEl.textContent = `${minLbs} – ${maxLbs} lbs`;
  }

  tdeeValueEl.textContent = `${tdee.toLocaleString()} kcal`;
  goalActionEl.textContent = category.goal;

  lastCalculated = {
    bmi: bmiRounded,
    category: category.label,
    badgeClass: category.badgeClass,
    weightKg: Math.round(weightKg * 10) / 10,
    heightCm: Math.round(heightCm * 10) / 10,
    tdee,
  };

  renderRecommendations(category, tdee);
  return true;
}

bmiForm.addEventListener("submit", (e) => {
  e.preventDefault();
  calculateAndRender();
});

// ---------- Tabs ----------
tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.tab;
    tabButtons.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    tabPanels.forEach((p) => p.classList.remove("active"));

    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    document.getElementById(`tab-${target}`).classList.add("active");
  });
});

// ---------- History & Chart ----------
function loadHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveHistory(entries) {
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(entries));
}

function renderHistoryChart(entries) {
  if (!bmiChartCanvas || entries.length === 0) return;

  const ctx = bmiChartCanvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const rect = bmiChartCanvas.getBoundingClientRect();
  const width = rect.width || 760;
  const height = 220;

  bmiChartCanvas.width = width * dpr;
  bmiChartCanvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const textColor = isDark ? "#94a3b8" : "#64748b";
  const gridColor = isDark ? "#1f2937" : "#e2e8f0";
  const lineColor = isDark ? "#34d399" : "#10b981";

  ctx.clearRect(0, 0, width, height);

  // Use chronological order (oldest -> newest) for chart
  const points = [...entries].reverse().slice(-12);
  const pad = { top: 24, right: 24, bottom: 32, left: 42 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const bmis = points.map((p) => p.bmi);
  const minBmi = Math.floor(Math.min(...bmis, 17) - 1);
  const maxBmi = Math.ceil(Math.max(...bmis, 27) + 1);
  const range = Math.max(4, maxBmi - minBmi);

  // Horizontal grid lines
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  ctx.font = "11px sans-serif";
  ctx.fillStyle = textColor;
  ctx.textAlign = "right";

  for (let i = 0; i <= 4; i++) {
    const val = minBmi + (range * i) / 4;
    const y = pad.top + plotH - (i / 4) * plotH;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(val.toFixed(1), pad.left - 8, y + 4);
  }

  // Healthy band (18.5 - 24.9)
  const yHealthyTop = pad.top + plotH - ((Math.min(24.9, maxBmi) - minBmi) / range) * plotH;
  const yHealthyBot = pad.top + plotH - ((Math.max(18.5, minBmi) - minBmi) / range) * plotH;
  if (yHealthyBot > yHealthyTop) {
    ctx.fillStyle = isDark ? "rgba(52, 211, 153, 0.08)" : "rgba(16, 185, 129, 0.09)";
    ctx.fillRect(pad.left, yHealthyTop, plotW, yHealthyBot - yHealthyTop);
  }

  // Plot line
  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? pad.left + plotW / 2
        : pad.left + (idx / (points.length - 1)) * plotW;
    const y = pad.top + plotH - ((p.bmi - minBmi) / range) * plotH;
    return { x, y, bmi: p.bmi, date: p.shortDate };
  });

  if (coords.length > 1) {
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    coords.forEach((c, i) => {
      if (i === 0) ctx.moveTo(c.x, c.y);
      else ctx.lineTo(c.x, c.y);
    });
    ctx.stroke();
  }

  // Plot dots & labels
  ctx.textAlign = "center";
  coords.forEach((c) => {
    ctx.fillStyle = lineColor;
    ctx.beginPath();
    ctx.arc(c.x, c.y, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isDark ? "#f1f5f9" : "#0f172a";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText(c.bmi.toFixed(1), c.x, c.y - 9);

    ctx.fillStyle = textColor;
    ctx.font = "10px sans-serif";
    ctx.fillText(c.date, c.x, height - 10);
  });
}

function renderHistory() {
  const entries = loadHistory();

  if (entries.length === 0) {
    historyEmptyEl.classList.remove("hidden");
    historyContentEl.classList.add("hidden");
    return;
  }

  historyEmptyEl.classList.add("hidden");
  historyContentEl.classList.remove("hidden");

  historyTableBody.innerHTML = entries
    .map(
      (entry) => `
      <tr>
        <td>${entry.dateLabel}</td>
        <td>${entry.weightKg} kg</td>
        <td>${entry.heightCm} cm</td>
        <td><strong>${entry.bmi.toFixed(1)}</strong></td>
        <td><span class="badge ${entry.badgeClass}">${entry.category}</span></td>
        <td>
          <button type="button" class="delete-row-btn" data-id="${entry.id}">Delete</button>
        </td>
      </tr>
    `
    )
    .join("");

  renderHistoryChart(entries);
}

saveHistoryBtn.addEventListener("click", () => {
  if (!calculateAndRender() || !lastCalculated) return;

  const now = new Date();
  const entry = {
    id: Date.now().toString(),
    dateLabel: now.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
    shortDate: now.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    ...lastCalculated,
  };

  const entries = loadHistory();
  entries.unshift(entry);
  saveHistory(entries.slice(0, 30));
  renderHistory();
});

historyTableBody.addEventListener("click", (e) => {
  const btn = e.target.closest(".delete-row-btn");
  if (!btn) return;
  const id = btn.dataset.id;
  const updated = loadHistory().filter((item) => item.id !== id);
  saveHistory(updated);
  renderHistory();
});

clearHistoryBtn.addEventListener("click", () => {
  saveHistory([]);
  renderHistory();
});

window.addEventListener("resize", () => {
  renderHistoryChart(loadHistory());
});

// Initialize
initTheme();
syncMetricDisplays();
syncImperialDisplays();
calculateAndRender();
renderHistory();
