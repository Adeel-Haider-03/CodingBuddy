import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup as signupApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

export default function Signup() {
  const [form, setForm] = useState({ firstName: "", lastName: "", emailId: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { fetchUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signupApi(form);
      await fetchUser();
      navigate("/profile/edit");
      toast.success("Account created! Complete your profile.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="auth-page">
      <motion.div className="auth-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <h1 className="auth-title">Join CodingBuddy</h1>
        <p className="auth-subtitle">Create your developer profile and start connecting</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="signup-first">First Name</label>
            <input id="signup-first" className="input" placeholder="John" value={form.firstName} onChange={set("firstName")} required />
          </div>
          <div className="input-group">
            <label htmlFor="signup-last">Last Name</label>
            <input id="signup-last" className="input" placeholder="Doe" value={form.lastName} onChange={set("lastName")} required />
          </div>
          <div className="input-group">
            <label htmlFor="signup-email">Email</label>
            <input id="signup-email" type="email" className="input" placeholder="you@example.com" value={form.emailId} onChange={set("emailId")} required />
          </div>
          <div className="input-group">
            <label htmlFor="signup-password">Password</label>
            <input id="signup-password" type="password" className="input" placeholder="Min 8 characters" value={form.password} onChange={set("password")} required />
          </div>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width: "100%", marginTop: ".25rem" }}>
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </motion.div>
    </div>
  );
}
