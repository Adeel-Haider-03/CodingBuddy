import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function Landing() {
  return (
    <div className="landing">
      <div className="landing-bg" />
      <motion.div
        className="landing-content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="landing-title">
          Find Your <span>Coding Buddy</span>
        </h1>
        <p className="landing-subtitle">
          Connect with developers who share your tech stack. Swipe, match, and
          build amazing projects together.
        </p>
        <div className="landing-actions">
          <Link to="/signup" className="btn btn-primary btn-lg">
            Get Started — It's Free
          </Link>
          <Link to="/login" className="btn btn-lg">
            I have an account
          </Link>
        </div>
        <div className="landing-features">
          <div className="card feature-card">
            <div className="feature-icon">🎯</div>
            <h3 className="feature-title">Skill Matching</h3>
            <p className="feature-desc">
              Algorithm shows devs with overlapping skills first
            </p>
          </div>
          <div className="card feature-card">
            <div className="feature-icon">💬</div>
            <h3 className="feature-title">Real-Time Chat</h3>
            <p className="feature-desc">
              Instant messaging with typing indicators and read receipts
            </p>
          </div>
          <div className="card feature-card">
            <div className="feature-icon">🤖</div>
            <h3 className="feature-title">AI-Powered</h3>
            <p className="feature-desc">
              AI match analysis, bio generator, code assistant, and more
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
