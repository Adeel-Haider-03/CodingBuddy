import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  return (
    <div className="profile-page container">
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div className="profile-cover" />
        <div style={{ padding: "0 2rem 2rem" }}>
          <div className="profile-avatar-wrap">
            <img src={user.photoUrl} alt={user.firstName} className="avatar avatar-xl" style={{ border: "4px solid var(--bg-1)" }} />
          </div>
          <div style={{ textAlign: "center" }}>
            <h1 className="profile-name">{user.firstName} {user.lastName}</h1>
            {user.age && <span style={{ color: "var(--text-3)", fontSize: "0.9rem" }}>{user.age} years old • {user.gender || "Not specified"}</span>}
            <p className="profile-about">{user.about}</p>
            <div className="profile-links">
              {user.githubUrl && <a href={user.githubUrl} target="_blank" rel="noreferrer" className="profile-link">🔗 GitHub</a>}
              {user.linkedinUrl && <a href={user.linkedinUrl} target="_blank" rel="noreferrer" className="profile-link">💼 LinkedIn</a>}
              {user.portfolioUrl && <a href={user.portfolioUrl} target="_blank" rel="noreferrer" className="profile-link">🌐 Portfolio</a>}
            </div>
          </div>

          <div className="profile-section">
            <h3>🛠 Skills</h3>
            <div className="profile-skills">
              {user.skills?.length > 0 ? (
                user.skills.map((s) => <span key={s} className="skill-tag">{s}</span>)
              ) : (
                <p style={{ color: "var(--text-3)", fontSize: "0.85rem" }}>No skills added yet</p>
              )}
            </div>
          </div>

          <div style={{ marginTop: "2rem", textAlign: "center" }}>
            <button className="btn btn-primary" onClick={() => navigate("/profile/edit")}>
              Edit Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
