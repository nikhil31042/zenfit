import { useEffect, useState } from "react";
import { apiRequest } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminPage() {
  const { user: currentUser } = useAuth();
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [records, setRecords] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [error, setError] = useState("");

  const [newRec, setNewRec] = useState({
    category_key: "normal",
    section: "diet",
    title: "",
    tipsText: "",
  });

  async function loadAll() {
    setError("");
    try {
      const [statsRes, usersRes, recsRes, recTipsRes] = await Promise.all([
        apiRequest("/admin/stats"),
        apiRequest(`/admin/users${search ? `?q=${encodeURIComponent(search)}` : ""}`),
        apiRequest("/admin/records"),
        apiRequest("/admin/recommendations"),
      ]);
      setStats(statsRes.stats);
      setUsers(usersRes.users);
      setRecords(recsRes.records);
      setRecommendations(recTipsRes.recommendations);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleSearch(e) {
    e.preventDefault();
    try {
      const res = await apiRequest(`/admin/users?q=${encodeURIComponent(search)}`);
      setUsers(res.users);
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleRole(target) {
    try {
      const nextRole = target.role === "admin" ? "user" : "admin";
      await apiRequest(`/admin/users/${target.id}`, {
        method: "PATCH",
        body: JSON.stringify({ role: nextRole }),
      });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleActive(target) {
    try {
      await apiRequest(`/admin/users/${target.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !target.is_active }),
      });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteUser(id) {
    try {
      await apiRequest(`/admin/users/${id}`, { method: "DELETE" });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function createRecommendation(e) {
    e.preventDefault();
    const tips = newRec.tipsText
      .split("\n")
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      await apiRequest("/admin/recommendations", {
        method: "POST",
        body: JSON.stringify({
          category_key: newRec.category_key,
          section: newRec.section,
          title: newRec.title,
          tips,
        }),
      });
      setNewRec({ category_key: "normal", section: "diet", title: "", tipsText: "" });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteRecommendation(id) {
    try {
      await apiRequest(`/admin/recommendations/${id}`, { method: "DELETE" });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container page-wrap">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h1 style={{ margin: 0 }}>Admin Portal</h1>
          <p className="muted" style={{ margin: "0.2rem 0 0" }}>Manage users, monitor BMI activity, and edit recommendations</p>
        </div>

        <div className="tabs">
          {["overview", "users", "records", "recommendations"].map((t) => (
            <button
              key={t}
              type="button"
              className={`tab-btn ${tab === t ? "active" : ""}`}
              onClick={() => setTab(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error mt-1">{error}</div>}

      {tab === "overview" && stats && (
        <div className="mt-2">
          <div className="grid-3">
            <div className="stat-card">
              <span>Total Users</span>
              <strong>{stats.totalUsers}</strong>
            </div>
            <div className="stat-card">
              <span>Active Accounts</span>
              <strong>{stats.activeUsers}</strong>
            </div>
            <div className="stat-card">
              <span>Total BMI Check-ins</span>
              <strong>{stats.totalCheckins}</strong>
            </div>
          </div>

          <div className="grid-2 mt-2">
            <div className="card">
              <h3 style={{ marginTop: 0 }}>BMI Category Distribution</h3>
              {stats.categoryDistribution.length === 0 ? (
                <p className="muted">No BMI records logged yet.</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Check-ins</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.categoryDistribution.map((row) => (
                      <tr key={row.category}>
                        <td>{row.category}</td>
                        <td><strong>{row.count}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="card">
              <h3 style={{ marginTop: 0 }}>Recent Signups</h3>
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentUsers.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div><strong>{u.name}</strong></div>
                        <div className="muted" style={{ fontSize: "0.8rem" }}>{u.email}</div>
                      </td>
                      <td>
                        <span className={`badge ${u.role === "admin" ? "badge-admin" : "badge-normal"}`}>
                          {u.role}
                        </span>
                      </td>
                      <td>{u.is_active ? "Active" : "Suspended"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="card mt-2">
          <form onSubmit={handleSearch} style={{ display: "flex", gap: "0.75rem", marginBottom: "1rem" }}>
            <input
              placeholder="Search users by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Verified</th>
                  <th>Check-ins</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div><strong>{u.name}</strong></div>
                      <div className="muted" style={{ fontSize: "0.8rem" }}>{u.email}</div>
                    </td>
                    <td>
                      <span className={`badge ${u.role === "admin" ? "badge-admin" : "badge-normal"}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>{u.is_active ? "Active" : "Suspended"}</td>
                    <td>{u.is_verified ? "Yes" : "No"}</td>
                    <td>{u.checkin_count}</td>
                    <td>
                      {u.id !== currentUser?.id ? (
                        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleRole(u)}>
                            {u.role === "admin" ? "Make User" : "Make Admin"}
                          </button>
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => toggleActive(u)}>
                            {u.is_active ? "Suspend" : "Activate"}
                          </button>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteUser(u.id)}>
                            Delete
                          </button>
                        </div>
                      ) : (
                        <span className="muted">Current Admin</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "records" && (
        <div className="card mt-2">
          <h3 style={{ marginTop: 0 }}>Recent User BMI Check-ins</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Height</th>
                  <th>Weight</th>
                  <th>BMI</th>
                  <th>Category</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div><strong>{r.user_name}</strong></div>
                      <div className="muted" style={{ fontSize: "0.8rem" }}>{r.user_email}</div>
                    </td>
                    <td>{r.height_cm} cm</td>
                    <td>{r.weight_kg} kg</td>
                    <td><strong>{r.bmi}</strong></td>
                    <td>{r.category}</td>
                    <td>{new Date(r.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "recommendations" && (
        <div className="grid-2 mt-2">
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Add Recommendation Card</h3>
            <form onSubmit={createRecommendation}>
              <div className="form-row">
                <div className="form-group">
                  <label>BMI Category</label>
                  <select
                    value={newRec.category_key}
                    onChange={(e) => setNewRec({ ...newRec, category_key: e.target.value })}
                  >
                    <option value="underweight">Underweight</option>
                    <option value="normal">Normal</option>
                    <option value="overweight">Overweight</option>
                    <option value="obese">Obese</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Section</label>
                  <select
                    value={newRec.section}
                    onChange={(e) => setNewRec({ ...newRec, section: e.target.value })}
                  >
                    <option value="diet">Diet</option>
                    <option value="workout">Workout</option>
                    <option value="habits">Habits</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Card Title</label>
                <input
                  required
                  value={newRec.title}
                  onChange={(e) => setNewRec({ ...newRec, title: e.target.value })}
                  placeholder="e.g., High-Protein Breakfasts"
                />
              </div>
              <div className="form-group">
                <label>Tips (one per line)</label>
                <textarea
                  rows={4}
                  required
                  value={newRec.tipsText}
                  onChange={(e) => setNewRec({ ...newRec, tipsText: e.target.value })}
                  placeholder="Include 25–30g protein at breakfast&#10;Pair with whole-grain fiber"
                />
              </div>
              <button type="submit" className="btn btn-primary">Add Recommendation</button>
            </form>
          </div>

          <div className="card">
            <h3 style={{ marginTop: 0 }}>Existing Recommendations ({recommendations.length})</h3>
            <div style={{ display: "grid", gap: "0.75rem", maxHeight: "480px", overflowY: "auto" }}>
              {recommendations.map((rec) => (
                <div key={rec.id} className="stat-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong>{rec.title}</strong>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => deleteRecommendation(rec.id)}
                    >
                      Delete
                    </button>
                  </div>
                  <div className="muted" style={{ fontSize: "0.8rem", marginBottom: "0.4rem" }}>
                    {rec.category_key.toUpperCase()} &bull; {rec.section.toUpperCase()}
                  </div>
                  <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.85rem" }}>
                    {rec.tips.map((t, idx) => (
                      <li key={idx}>{t}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
