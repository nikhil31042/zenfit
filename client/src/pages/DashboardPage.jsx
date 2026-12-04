import { useEffect, useState } from "react";
import { apiRequest } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

function classifyBmi(bmi) {
  if (bmi < 18.5) return { key: "underweight", label: "Underweight", badge: "badge-under", goal: "Healthy Weight Gain" };
  if (bmi < 25) return { key: "normal", label: "Normal Weight", badge: "badge-normal", goal: "Maintain & Tone" };
  if (bmi < 30) return { key: "overweight", label: "Overweight", badge: "badge-over", goal: "Steady Fat Loss" };
  return { key: "obese", label: "Obese", badge: "badge-obese", goal: "Sustainable Weight Loss" };
}

function getGaugePercent(bmi) {
  const c = Math.min(40, Math.max(15, bmi));
  if (c < 18.5) return ((c - 15) / 3.5) * 14;
  if (c < 25) return 14 + ((c - 18.5) / 6.5) * 26;
  if (c < 30) return 40 + ((c - 25) / 5) * 20;
  return 60 + ((c - 30) / 10) * 40;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [unit, setUnit] = useState("metric");
  const [heightCm, setHeightCm] = useState(172);
  const [weightKg, setWeightKg] = useState(68);
  const [heightFt, setHeightFt] = useState(5);
  const [heightIn, setHeightIn] = useState(8);
  const [weightLbs, setWeightLbs] = useState(150);
  const [age, setAge] = useState(user?.age || 22);
  const [gender, setGender] = useState(user?.gender || "male");
  const [activity, setActivity] = useState(1.55);

  const [activeTab, setActiveTab] = useState("diet");
  const [recommendations, setRecommendations] = useState([]);
  const [history, setHistory] = useState([]);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiMessages, setAiMessages] = useState([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const effectiveHeightCm =
    unit === "metric" ? Number(heightCm) : (Number(heightFt) * 12 + Number(heightIn)) * 2.54;
  const effectiveWeightKg =
    unit === "metric" ? Number(weightKg) : Number(weightLbs) / 2.20462;

  const heightM = effectiveHeightCm / 100;
  const bmi = heightM > 0 ? Math.round((effectiveWeightKg / (heightM * heightM)) * 10) / 10 : 0;
  const category = classifyBmi(bmi);

  const baseBmr = 10 * effectiveWeightKg + 6.25 * effectiveHeightCm - 5 * Number(age || 22);
  const bmr = gender === "male" ? baseBmr + 5 : baseBmr - 161;
  const tdee = Math.round(bmr * Number(activity));

  const minHealthyKg = Math.round(18.5 * heightM * heightM * 10) / 10;
  const maxHealthyKg = Math.round(24.9 * heightM * heightM * 10) / 10;

  async function loadHistory() {
    try {
      const data = await apiRequest("/bmi/history");
      setHistory(data.records);
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    apiRequest(`/bmi/recommendations/${category.key}`)
      .then((data) => setRecommendations(data.recommendations))
      .catch(() => setRecommendations([]));
  }, [category.key]);

  async function handleSaveCheckin() {
    setErrorMsg("");
    setStatusMsg("");
    try {
      await apiRequest("/bmi/history", {
        method: "POST",
        body: JSON.stringify({
          heightCm: effectiveHeightCm,
          weightKg: effectiveWeightKg,
          tdee,
        }),
      });
      setStatusMsg("BMI check-in saved to your PostgreSQL history!");
      await loadHistory();
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function handleDeleteRecord(id) {
    try {
      await apiRequest(`/bmi/history/${id}`, { method: "DELETE" });
      setHistory((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setErrorMsg(err.message);
    }
  }

  async function askAiCoach(customPrompt) {
    const query = (customPrompt ?? aiPrompt).trim();
    if (!query) return;

    setAiError("");
    setAiLoading(true);
    try {
      const data = await apiRequest("/ai/coach", {
        method: "POST",
        body: JSON.stringify({
          prompt: query,
          bmi,
          category: category.label,
          heightCm: Math.round(effectiveHeightCm * 10) / 10,
          weightKg: Math.round(effectiveWeightKg * 10) / 10,
          tdee,
          age,
          gender,
        }),
      });
      setAiMessages((prev) => [
        { id: Date.now(), prompt: query, reply: data.reply, provider: data.provider },
        ...prev,
      ]);
      if (!customPrompt) setAiPrompt("");
    } catch (err) {
      setAiError(err.message);
    } finally {
      setAiLoading(false);
    }
  }

  const filteredRecs = recommendations.filter((r) => r.section === activeTab);

  return (
    <div className="container page-wrap">
      {!user?.is_verified && (
        <div className="alert alert-info">
          Your email is not verified yet. Visit your <a href="/profile">Profile</a> or check your registration token to verify.
        </div>
      )}

      {errorMsg && <div className="alert alert-error">{errorMsg}</div>}
      {statusMsg && <div className="alert alert-success">{statusMsg}</div>}

      <div className="grid-2">
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ margin: 0 }}>BMI Calculator</h2>
            <div className="tabs">
              <button
                type="button"
                className={`tab-btn ${unit === "metric" ? "active" : ""}`}
                onClick={() => setUnit("metric")}
              >
                Metric
              </button>
              <button
                type="button"
                className={`tab-btn ${unit === "imperial" ? "active" : ""}`}
                onClick={() => setUnit("imperial")}
              >
                Imperial
              </button>
            </div>
          </div>

          {unit === "metric" ? (
            <div className="form-row">
              <div className="form-group">
                <label>Height (cm)</label>
                <input
                  type="number"
                  min="50"
                  max="260"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Weight (kg)</label>
                <input
                  type="number"
                  min="20"
                  max="300"
                  step="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                />
              </div>
            </div>
          ) : (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label>Height (ft)</label>
                  <input type="number" min="2" max="8" value={heightFt} onChange={(e) => setHeightFt(e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Height (in)</label>
                  <input type="number" min="0" max="11" value={heightIn} onChange={(e) => setHeightIn(e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label>Weight (lbs)</label>
                <input type="number" min="45" max="660" value={weightLbs} onChange={(e) => setWeightLbs(e.target.value)} />
              </div>
            </>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>Age</label>
              <input type="number" min="10" max="100" value={age} onChange={(e) => setAge(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Activity Level</label>
            <select value={activity} onChange={(e) => setActivity(Number(e.target.value))}>
              <option value={1.2}>Sedentary</option>
              <option value={1.375}>Lightly Active (1–3 days/wk)</option>
              <option value={1.55}>Moderately Active (3–5 days/wk)</option>
              <option value={1.725}>Very Active (6–7 days/wk)</option>
            </select>
          </div>

          <button type="button" className="btn btn-primary" style={{ width: "100%" }} onClick={handleSaveCheckin}>
            Save BMI Check-in
          </button>
        </div>

        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h2 style={{ margin: 0 }}>Your Result</h2>
            <span className={`badge ${category.badge}`}>{category.label}</span>
          </div>

          <div style={{ textAlign: "center", padding: "1.4rem 0 0.6rem" }}>
            <div style={{ fontSize: "3.2rem", fontWeight: 800, lineHeight: 1 }}>{bmi.toFixed(1)}</div>
            <p className="muted">kg/m² &bull; {category.goal}</p>
          </div>

          <div className="gauge-bar">
            <div className="gauge-seg seg-under" />
            <div className="gauge-seg seg-normal" />
            <div className="gauge-seg seg-over" />
            <div className="gauge-seg seg-obese" />
            <div className="gauge-marker" style={{ left: `${getGaugePercent(bmi)}%` }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem" }} className="muted">
            <span>15</span>
            <span>18.5</span>
            <span>25</span>
            <span>30</span>
            <span>40+</span>
          </div>

          <div className="grid-3 mt-2">
            <div className="stat-card">
              <span>Healthy Weight</span>
              <strong style={{ fontSize: "1rem" }}>{minHealthyKg}–{maxHealthyKg} kg</strong>
            </div>
            <div className="stat-card">
              <span>Est. Maintenance</span>
              <strong style={{ fontSize: "1rem" }}>{tdee} kcal</strong>
            </div>
            <div className="stat-card">
              <span>Saved Check-ins</span>
              <strong style={{ fontSize: "1rem" }}>{history.length}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="card mt-2">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h2 style={{ margin: 0 }}>Personalized Recommendations ({category.label})</h2>
            <p className="muted" style={{ margin: "0.2rem 0 0" }}>Managed dynamically from PostgreSQL</p>
          </div>
          <div className="tabs">
            {["diet", "workout", "habits"].map((t) => (
              <button
                key={t}
                type="button"
                className={`tab-btn ${activeTab === t ? "active" : ""}`}
                onClick={() => setActiveTab(t)}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid-3 mt-1">
          {filteredRecs.map((rec) => (
            <div key={rec.id} className="stat-card">
              <h3 style={{ marginTop: 0 }}>{rec.title}</h3>
              <ul style={{ paddingLeft: "1.1rem", margin: 0 }} className="muted">
                {rec.tips.map((tip, i) => (
                  <li key={i} style={{ marginBottom: "0.35rem" }}>{tip}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* AI Fitness & Diet Coach */}
      <div className="card mt-2">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem" }}>
          <div>
            <h2 style={{ margin: 0 }}>AI Fitness &amp; Diet Coach</h2>
            <p className="muted" style={{ margin: "0.2rem 0 0" }}>
              Ask for custom meal plans, workouts, or macro advice beyond the saved tips.
            </p>
          </div>
          <span className="badge badge-normal">Uses live BMI ({bmi.toFixed(1)}) &amp; TDEE ({tdee} kcal)</span>
        </div>

        <div className="tabs mt-1">
          {[
            "Give me a 1-day Indian meal plan for my BMI",
            "Suggest a 30-min home workout",
            "High-protein vegetarian snack ideas",
          ].map((preset) => (
            <button
              key={preset}
              type="button"
              className="tab-btn"
              disabled={aiLoading}
              onClick={() => askAiCoach(preset)}
            >
              {preset}
            </button>
          ))}
        </div>

        <form
          className="mt-1"
          style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}
          onSubmit={(e) => {
            e.preventDefault();
            askAiCoach();
          }}
        >
          <input
            style={{ flex: "1 1 260px" }}
            placeholder="Ask anything (e.g., 4-day gym split for fat loss, high-protein breakfast)..."
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            disabled={aiLoading}
          />
          <button type="submit" className="btn btn-primary" disabled={aiLoading}>
            {aiLoading ? "Thinking..." : "Ask AI Coach"}
          </button>
        </form>

        {aiError && <div className="alert alert-error mt-1">{aiError}</div>}

        {aiMessages.length > 0 && (
          <div style={{ display: "grid", gap: "0.85rem", marginTop: "1rem" }}>
            {aiMessages.map((msg) => (
              <div key={msg.id} className="stat-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginBottom: "0.45rem" }}>
                  <strong>Q: {msg.prompt}</strong>
                  <span className="badge badge-under">
                    {msg.provider === "gemini" ? "Gemini AI" : "Smart Coach"}
                  </span>
                </div>
                <pre style={{ margin: 0, whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: "0.9rem" }} className="muted">
                  {msg.reply}
                </pre>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* History Table */}
      <div className="card mt-2">
        <h2 style={{ marginTop: 0 }}>Your Check-in History</h2>
        {history.length === 0 ? (
          <p className="muted">No saved check-ins yet. Click "Save BMI Check-in" above to record your first entry.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Height</th>
                  <th>Weight</th>
                  <th>BMI</th>
                  <th>Category</th>
                  <th>TDEE</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {history.map((row) => (
                  <tr key={row.id}>
                    <td>{new Date(row.created_at).toLocaleDateString()}</td>
                    <td>{row.height_cm} cm</td>
                    <td>{row.weight_kg} kg</td>
                    <td><strong>{row.bmi}</strong></td>
                    <td>{row.category}</td>
                    <td>{row.tdee ? `${row.tdee} kcal` : "—"}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteRecord(row.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
