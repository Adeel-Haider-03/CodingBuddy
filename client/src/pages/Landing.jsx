import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import DemoButton from "../components/DemoButton";

export default function Landing() {
  return (
    <div className="landing">
      <motion.div
        className="landing-content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1, duration: 0.4 }}>
          <span style={{ display: "inline-block", padding: "0.25rem 0.75rem", background: "var(--bg-2)", border: "1px solid var(--border)", borderRadius: "var(--radius-full)", fontSize: "0.75rem", color: "var(--text-2)", marginBottom: "1.5rem", fontWeight: 500 }}>
            Connect with developers. Build together.
          </span>
        </motion.div>
        
        <h1 className="landing-title">
          Find Your Perfect <br />
          Coding Buddy
        </h1>
        <p className="landing-subtitle">
          Connect with developers who share your tech stack. Swipe, match, chat, and
          build amazing projects together.
        </p>
        <div className="landing-actions">
          <Link to="/signup" className="btn btn-primary btn-lg">
            Get Started
          </Link>
          <Link to="/login" className="btn btn-lg">
            Sign In
          </Link>
          <DemoButton className="btn btn-lg" />
        </div>
        
        <motion.div 
          className="landing-features"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <div className="card feature-card">
            <div className="feature-icon">🎯</div>
            <h3 className="feature-title">Smart Skill Matching</h3>
            <p className="feature-desc">
              Our algorithm shows developers with overlapping skills first.
            </p>
          </div>
          <div className="card feature-card">
            <div className="feature-icon">💬</div>
            <h3 className="feature-title">Real-Time Chat</h3>
            <p className="feature-desc">
              Instant messaging to keep your conversations flowing.
            </p>
          </div>
          <div className="card feature-card">
            <div className="feature-icon">🤖</div>
            <h3 className="feature-title">AI-Powered Hub</h3>
            <p className="feature-desc">
              AI match analysis and a built-in code assistant.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
