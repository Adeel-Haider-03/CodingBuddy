import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function NotFound() {
  return (
    <div style={{
      minHeight: "calc(100vh - 65px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "column",
      gap: "1.5rem",
      padding: "2rem",
      textAlign: "center"
    }}>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}
      >
        <div style={{ fontSize: "6rem", lineHeight: 1 }}>🔍</div>
        <h1 style={{
          fontSize: "6rem",
          fontWeight: 800,
          color: "var(--text-0)",
          lineHeight: 1.1,
          fontFamily: "'Inter', sans-serif"
        }}>
          404
        </h1>
        <p style={{
          fontSize: "1.2rem",
          color: "var(--text-2)",
          maxWidth: 400,
          lineHeight: 1.6,
        }}>
          Oops! This page doesn't exist. Maybe the developer you're looking for is somewhere else.
        </p>
        <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
          <Link to="/feed" className="btn btn-primary btn-lg">
            Back to Discover
          </Link>
          <Link to="/" className="btn btn-ghost btn-lg">
            Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
