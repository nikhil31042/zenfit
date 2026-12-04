import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const { refreshUser } = useAuth();
  const [token, setToken] = useState(searchParams.get("token") || "");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function verify(tok) {
    setError("");
    setStatus("");
    try {
      const data = await apiRequest("/auth/verify-email", {
        method: "POST",
        body: JSON.stringify({ token: tok }),
      });
      setStatus(data.message);
      await refreshUser();
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    const initial = searchParams.get("token");
    if (initial) {
      verify(initial);
    }
  }, []);

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <h1>Verify Email</h1>
        <p className="muted">Confirm your email address using your verification token.</p>

        {error && <div className="alert alert-error">{error}</div>}
        {status && (
          <div className="alert alert-success">
            {status} <Link to="/dashboard">Go to Dashboard</Link>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            verify(token);
          }}
        >
          <div className="form-group">
            <label htmlFor="vtoken">Verification Token</label>
            <input
              id="vtoken"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
            Verify Email
          </button>
        </form>
      </div>
    </div>
  );
}
