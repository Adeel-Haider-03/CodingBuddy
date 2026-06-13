import { useState, useRef, useEffect } from "react";
import { aiChatAssist } from "../services/api";
import { motion, AnimatePresence } from "framer-motion";

export default function AiChatAssistant({ onClose, inline = false }) {
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hey! I'm your coding assistant 🤖\n\nI can help you:\n• **Explain code** — paste any snippet\n• **Generate code** — describe what you need\n• **Debug** — share error messages\n\nWhat can I help with?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((p) => [...p, { role: "user", text: userMsg }]);
    setLoading(true);

    try {
      // Pass last few messages as context
      const context = messages.slice(-6).map((m) => `${m.role === "user" ? "User" : "AI"}: ${m.text}`).join("\n");
      const res = await aiChatAssist(userMsg, context);
      setMessages((p) => [...p, { role: "ai", text: res.data.data.response }]);
    } catch (err) {
      setMessages((p) => [...p, { role: "ai", text: "Sorry, I couldn't process that. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const renderText = (text) => {
    // Handle code blocks
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts.map((part, i) => {
      if (part.startsWith("```") && part.endsWith("```")) {
        const lines = part.slice(3, -3).split("\n");
        const lang = lines[0]?.trim() || "";
        const code = (lang ? lines.slice(1) : lines).join("\n");
        return (
          <div key={i} className="ai-code-block">
            <div className="ai-code-header">
              <span>{lang || "code"}</span>
              <button onClick={() => { navigator.clipboard.writeText(code); }} className="ai-code-copy">Copy</button>
            </div>
            <pre><code>{code}</code></pre>
          </div>
        );
      }
      // Inline formatting
      return part.split("\n").map((line, j) => {
        const formatted = line
          .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
          .replace(/`([^`]+)`/g, '<code style="background:rgba(168,85,247,0.15);padding:1px 5px;border-radius:3px;font-size:0.85em">$1</code>')
          .replace(/\*([^*]+)\*/g, "<em>$1</em>");
        if (line.startsWith("• ") || line.startsWith("- ")) {
          return <li key={`${i}-${j}`} style={{ marginLeft: "1rem", marginBottom: "0.2rem" }} dangerouslySetInnerHTML={{ __html: formatted.slice(2) }} />;
        }
        if (!line.trim()) return <br key={`${i}-${j}`} />;
        return <span key={`${i}-${j}`} dangerouslySetInnerHTML={{ __html: formatted + " " }} />;
      });
    });
  };

  return (
    <motion.div
      className={inline ? "inline-ai-chat" : "ai-assistant-panel"}
      initial={inline ? { opacity: 0, y: 20 } : { x: 400, opacity: 0 }}
      animate={inline ? { opacity: 1, y: 0 } : { x: 0, opacity: 1 }}
      exit={inline ? { opacity: 0, y: -20 } : { x: 400, opacity: 0 }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
    >
      <div className="ai-assistant-header">
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span style={{ fontSize: "1.3rem" }}>🤖</span>
          <div>
            <h3 style={{ fontSize: "0.95rem", fontWeight: 600 }}>AI Assistant</h3>
            <span style={{ fontSize: "0.7rem", color: "var(--green)" }}>Powered by Gemini</span>
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
      </div>

      <div className="ai-assistant-messages">
        {messages.map((m, i) => (
          <div key={i} className={`ai-msg ${m.role === "user" ? "ai-msg-user" : "ai-msg-ai"}`}>
            {m.role === "ai" && <span className="ai-msg-avatar">🤖</span>}
            <div className={`ai-msg-bubble ${m.role}`}>{renderText(m.text)}</div>
          </div>
        ))}
        {loading && (
          <div className="ai-msg ai-msg-ai">
            <span className="ai-msg-avatar">🤖</span>
            <div className="ai-msg-bubble ai ai-typing">
              <span className="ai-dot" /><span className="ai-dot" /><span className="ai-dot" />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="ai-assistant-input">
        <input
          className="input"
          placeholder="Ask about code, debugging, snippets..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") handleSend(); }}
          disabled={loading}
        />
        <button className="send-btn" onClick={handleSend} disabled={!input.trim() || loading} style={{ width: 38, height: 38, fontSize: "1rem" }}>
          ➤
        </button>
      </div>
    </motion.div>
  );
}
