import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
    gender: "male",
  });
  const [error, setError] = useState("");
  const [verificationToken, setVerificationToken] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await register(form);
      if (data.verificationToken) {
        setVerificationToken(data.verificationToken);
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <h1>Create Account</h1>
        <p className="muted">Start tracking your BMI and personalized fitness goals</p>

        {error && <div className="alert alert-error">{error}</div>}

        {verificationToken ? (
          <div className="alert alert-info">
            <p style={{ margin: "0 0 0.5rem" }}>
              <strong>Account created!</strong> Copy your verification token (dev mode) to verify your email, or continue to your dashboard:
            </p>
            <code style={{ wordBreak: "break-all", fontSize: "0.8rem" }}>{verificationToken}</code>
            <div className="mt-1" style={{ display: "flex", gap: "0.5rem" }}>
              <Link to={`/verify-email?token=${verificationToken}`} className="btn btn-primary btn-sm">
                Verify Email Now
              </Link>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => navigate("/dashboard")}>
                Go to Dashboard
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nikhil Negi"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password (min 6 chars)</label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="age">Age (optional)</label>
                <input
                  id="age"
                  type="number"
                  min="10"
                  max="100"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label htmlFor="gender">Gender</label>
                <select
                  id="gender"
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={submitting}>
              {submitting ? "Creating account..." : "Sign Up"}
            </button>
          </form>
        )}

        <p className="muted mt-1" style={{ textAlign: "center" }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
