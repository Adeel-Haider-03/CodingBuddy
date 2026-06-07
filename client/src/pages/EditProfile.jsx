import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { updateProfile, uploadPhoto } from "../services/api";
import toast from "react-hot-toast";

export default function EditProfile() {
  const { user, fetchUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    age: user?.age || "",
    gender: user?.gender || "",
    about: user?.about || "",
    skills: user?.skills?.join(", ") || "",
    githubUrl: user?.githubUrl || "",
    linkedinUrl: user?.linkedinUrl || "",
    portfolioUrl: user?.portfolioUrl || "",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = {
        ...form,
        age: form.age ? Number(form.age) : undefined,
        skills: form.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (!data.age) delete data.age;
      await updateProfile(data);
      await fetchUser();
      toast.success("Profile updated!");
      navigate("/profile");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handlePhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("photo", file);
      await uploadPhoto(fd);
      await fetchUser();
      toast.success("Photo updated!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="profile-page container">
      <div className="card" style={{ padding: "2rem" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "1.5rem" }}>Edit Profile</h1>

        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <img src={user?.photoUrl} alt="" className="avatar avatar-xl" style={{ margin: "0 auto 1rem" }} />
          <div>
            <label className="btn btn-ghost btn-sm" style={{ cursor: "pointer" }}>
              {uploading ? "Uploading..." : "Change Photo"}
              <input type="file" accept="image/*" onChange={handlePhoto} style={{ display: "none" }} hidden />
            </label>
          </div>
        </div>

        <form className="profile-edit-form" onSubmit={handleSave}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="input-group">
              <label>First Name</label>
              <input className="input" value={form.firstName} onChange={set("firstName")} required />
            </div>
            <div className="input-group">
              <label>Last Name</label>
              <input className="input" value={form.lastName} onChange={set("lastName")} required />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="input-group">
              <label>Age</label>
              <input className="input" type="number" min="18" max="100" value={form.age} onChange={set("age")} />
            </div>
            <div className="input-group">
              <label>Gender</label>
              <select className="input" value={form.gender} onChange={set("gender")}>
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div className="input-group">
            <label>About</label>
            <textarea className="input" rows={3} maxLength={500} value={form.about} onChange={set("about")} placeholder="Tell others about yourself..." />
          </div>
          <div className="input-group">
            <label>Skills (comma-separated)</label>
            <input className="input" value={form.skills} onChange={set("skills")} placeholder="React, Node.js, MongoDB, Python" />
          </div>
          <div className="input-group">
            <label>GitHub URL</label>
            <input className="input" value={form.githubUrl} onChange={set("githubUrl")} placeholder="https://github.com/username" />
          </div>
          <div className="input-group">
            <label>LinkedIn URL</label>
            <input className="input" value={form.linkedinUrl} onChange={set("linkedinUrl")} placeholder="https://linkedin.com/in/username" />
          </div>
          <div className="input-group">
            <label>Portfolio URL</label>
            <input className="input" value={form.portfolioUrl} onChange={set("portfolioUrl")} placeholder="https://yoursite.com" />
          </div>
          <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem" }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => navigate("/profile")}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
