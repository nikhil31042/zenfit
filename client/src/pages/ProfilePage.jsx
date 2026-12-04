import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [age, setAge] = useState(user?.age || "");
  const [gender, setGender] = useState(user?.gender || "male");
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passMsg, setPassMsg] = useState("");
  const [passErr, setPassErr] = useState("");

  async function handleProfileSave(e) {
    e.preventDefault();
    setProfileMsg("");
    setProfileErr("");
    try {
      const data = await apiRequest("/auth/profile", {
        method: "PUT",
        body: JSON.stringify({ name, age: age ? Number(age) : null, gender }),
      });
      setUser(data.user);
      setProfileMsg(data.message);
    } catch (err) {
      setProfileErr(err.message);
    }
  }

  async function handlePasswordSave(e) {
    e.preventDefault();
    setPassMsg("");
    setPassErr("");
    try {
      const data = await apiRequest("/auth/change-password", {
        method: "PUT",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setPassMsg(data.message);
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      setPassErr(err.message);
    }
  }

  return (
    <div className="container page-wrap">
      <div className="grid-2">
        <div className="card">
          <h2 style={{ marginTop: 0 }}>Account Profile</h2>
          <p className="muted">
            Email: <strong>{user?.email}</strong> &bull;{" "}
            {user?.is_verified ? (
              <span className="badge badge-normal">Verified</span>
            ) : (
              <Link to="/verify-email">Verify Email</Link>
            )}
          </p>

          {profileErr && <div className="alert alert-error">{profileErr}</div>}
          {profileMsg && <div className="alert alert-success">{profileMsg}</div>}

          <form onSubmit={handleProfileSave}>
            <div className="form-group">
              <label>Full Name</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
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
            <button type="submit" className="btn btn-primary">Save Profile</button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ marginTop: 0 }}>Change Password</h2>
          {passErr && <div className="alert alert-error">{passErr}</div>}
          {passMsg && <div className="alert alert-success">{passMsg}</div>}

          <form onSubmit={handlePasswordSave}>
            <div className="form-group">
              <label>Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>New Password (min 6 chars)</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">Update Password</button>
          </form>
        </div>
      </div>
    </div>
  );
}
