import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { aiMatch, aiBio, aiResumeReview, aiProjectIdeas } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { updateProfile } from "../services/api";
import AiChatAssistant from "../components/AiChatAssistant";
import toast from "react-hot-toast";

const features = [
  { id: "match", icon: "🎯", title: "AI Developer Match", desc: "Find the best collaborators for your stack", color: "#a855f7" },
  { id: "bio", icon: "✍️", title: "AI Bio Generator", desc: "Generate a killer developer bio from your skills", color: "#00d2ff" },
  { id: "chat", icon: "💬", title: "AI Code Assistant", desc: "Your personal coding pair programmer", color: "#10b981" },
  { id: "projects", icon: "🚀", title: "AI Project Ideas", desc: "Discover projects you should build next", color: "#ff6b6b" },
];

export default function AiHub() {
  const { user, fetchUser } = useAuth();
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [bioTone, setBioTone] = useState("professional");
  const [projectFocus, setProjectFocus] = useState("");

  const handleFeature = async (id) => {
    if (active === id && result) {
      setActive(null);
      setResult("");
      return;
    }
    setActive(id);
    setResult("");
    setLoading(true);
    try {
      let res;
      switch (id) {
        case "match":
          res = await aiMatch();
          setResult(res.data.data.analysis);
          break;
        case "bio":
          res = await aiBio(bioTone);
          setResult(res.data.data.bio);
          break;
        case "chat":
          // Handled by inline component
          break;
        case "projects":
          res = await aiProjectIdeas(projectFocus);
          setResult(res.data.data.ideas);
          break;
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "AI request failed");
      setResult("");
    } finally {
      setLoading(false);
    }
  };

  const applyBio = async (bioText) => {
    try {
      await updateProfile({ about: bioText });
      await fetchUser();
      toast.success("Bio applied to your profile!");
    } catch {
      toast.error("Failed to apply bio");
    }
  };

  // Simple markdown renderer for AI responses
  const renderMarkdown = (text) => {
    if (!text) return null;
    return text.split("\n").map((line, i) => {
      // Headers
      if (line.startsWith("### ")) return <h4 key={i} style={{ marginTop: "1rem", color: "var(--purple)" }}>{line.slice(4)}</h4>;
      if (line.startsWith("## ")) return <h3 key={i} style={{ marginTop: "1.2rem", color: "var(--text-0)" }}>{line.slice(3)}</h3>;
      if (line.startsWith("# ")) return <h2 key={i} style={{ marginTop: "1.5rem" }}>{line.slice(2)}</h2>;
      // Bold
      const boldParsed = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      // Code inline
      const codeParsed = boldParsed.replace(/`([^`]+)`/g, '<code style="background:rgba(168,85,247,0.15);padding:2px 6px;border-radius:4px;font-size:0.85em">$1</code>');
      // List items
      if (line.startsWith("- ") || line.startsWith("* ")) {
        return <li key={i} style={{ marginLeft: "1.5rem", marginBottom: "0.3rem" }} dangerouslySetInnerHTML={{ __html: codeParsed.slice(2) }} />;
      }
      if (/^\d+\.\s/.test(line)) {
        return <li key={i} style={{ marginLeft: "1.5rem", marginBottom: "0.3rem", listStyleType: "decimal" }} dangerouslySetInnerHTML={{ __html: codeParsed.replace(/^\d+\.\s/, "") }} />;
      }
      // Empty line
      if (!line.trim()) return <br key={i} />;
      // Regular paragraph
      return <p key={i} style={{ marginBottom: "0.4rem" }} dangerouslySetInnerHTML={{ __html: codeParsed }} />;
    });
  };

  return (
    <div className="container" style={{ padding: "2rem 1.5rem", maxWidth: 900 }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
          <h1 style={{ fontSize: "2rem", fontWeight: 800 }}>
            <span style={{ color: "var(--accent)" }}>
              AI-Powered
            </span>{" "}Features
          </h1>
          <p style={{ color: "var(--text-2)", marginTop: "0.5rem" }}>
            Supercharge your developer journey with AI
          </p>
        </div>

        <div className="ai-features-grid">
          {features.map((f) => (
            <div key={f.id}>
              <motion.div
                className={`ai-feature-card ${active === f.id ? "active" : ""}`}
                onClick={() => {
                  if (f.id === "bio" || f.id === "projects" || f.id === "chat") {
                    setActive(active === f.id ? null : f.id);
                    if (active === f.id) setResult("");
                  } else {
                    handleFeature(f.id);
                  }
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{ "--accent": f.color }}
              >
                <div className="ai-feature-icon">{f.icon}</div>
                <div>
                  <h3 className="ai-feature-title">{f.title}</h3>
                  <p className="ai-feature-desc">{f.desc}</p>
                </div>
                {loading && active === f.id && <div className="spinner" style={{ width: 24, height: 24, marginLeft: "auto" }} />}
              </motion.div>

              {/* Bio tone selector */}
              <AnimatePresence>
                {active === f.id && f.id === "bio" && !result && (
                  <motion.div className="ai-options" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                    <label style={{ fontSize: "0.85rem", color: "var(--text-2)" }}>Tone:</label>
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                      {["professional", "casual", "creative"].map((t) => (
                        <button key={t} className={`btn btn-sm ${bioTone === t ? "btn-primary" : "btn-ghost"}`} onClick={() => setBioTone(t)}>
                          {t.charAt(0).toUpperCase() + t.slice(1)}
                        </button>
                      ))}
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => handleFeature("bio")} disabled={loading}>
                      {loading ? "Generating..." : "Generate Bio"}
                    </button>
                  </motion.div>
                )}
                {active === f.id && f.id === "projects" && !result && (
                  <motion.div className="ai-options" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                    <input className="input" placeholder="Focus area (optional) e.g. 'AI', 'Mobile', 'DevOps'" value={projectFocus} onChange={(e) => setProjectFocus(e.target.value)} />
                    <button className="btn btn-primary btn-sm" onClick={() => handleFeature("projects")} disabled={loading}>
                      {loading ? "Thinking..." : "Get Ideas"}
                    </button>
                  </motion.div>
                )}
                
                {/* Inline AI Chat */}
                {active === f.id && f.id === "chat" && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                    <AiChatAssistant inline={true} onClose={() => setActive(null)} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        {/* Result Display */}
        <AnimatePresence>
          {result && (
            <motion.div
              className="ai-result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                <h3 style={{ fontSize: "1.1rem", fontWeight: 600 }}>
                  {features.find((f) => f.id === active)?.icon} AI Response
                </h3>
                <button className="btn btn-ghost btn-sm" onClick={() => { setResult(""); setActive(null); }}>
                  Close ✕
                </button>
              </div>
              <div className="ai-result-body">
                {renderMarkdown(result)}
              </div>
              {active === "bio" && (
                <div style={{ marginTop: "1rem", display: "flex", gap: "0.5rem" }}>
                  <button className="btn btn-success btn-sm" onClick={() => {
                    const lines = result.split("\n").filter((l) => l.trim() && !l.startsWith("#") && !l.startsWith("*"));
                    const firstBio = lines.find((l) => /^\d/.test(l))?.replace(/^\d+\.\s*/, "").replace(/\*\*/g, "") || lines[0];
                    if (firstBio) applyBio(firstBio);
                  }}>
                    Apply First Bio to Profile
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => { navigator.clipboard.writeText(result); toast.success("Copied!"); }}>
                    Copy All
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
