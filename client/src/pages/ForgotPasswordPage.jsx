import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client.js";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const data = await apiRequest("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setMessage(data.message);
      if (data.resetToken) setResetToken(data.resetToken);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <h1>Forgot Password</h1>
        <p className="muted">Enter your email to generate a password reset token.</p>

        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        {resetToken && (
          <div className="alert alert-info">
            <div>Dev Reset Token: <code style={{ wordBreak: "break-all" }}>{resetToken}</code></div>
            <Link to={`/reset-password?token=${resetToken}`} className="btn btn-primary btn-sm mt-1">
              Proceed to Reset Password
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
            Send Reset Token
          </button>
        </form>

        <p className="muted mt-1" style={{ textAlign: "center" }}>
          <Link to="/login">Back to Login</Link>
        </p>
      </div>
    </div>
  );
}
