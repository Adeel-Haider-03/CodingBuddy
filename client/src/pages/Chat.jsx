import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getConversations, getChatHistory, markChatRead } from "../services/api";
import { useSocket } from "../context/SocketContext";
import { useAuth } from "../context/AuthContext";
import { AnimatePresence } from "framer-motion";
import AiChatAssistant from "../components/AiChatAssistant";

export default function Chat() {
  const { userId: activeId } = useParams();
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const navigate = useNavigate();

  const [convos, setConvos] = useState([]);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [activeUser, setActiveUser] = useState(null);
  const [typing, setTyping] = useState(false);
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [showAi, setShowAi] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeout = useRef(null);

  // Load conversations
  useEffect(() => {
    getConversations()
      .then((r) => setConvos(r.data.data))
      .catch(() => {})
      .finally(() => setLoadingConvos(false));
  }, []);

  // Load messages when active chat changes
  useEffect(() => {
    if (!activeId) return;
    getChatHistory(activeId).then((r) => {
      setMessages(r.data.data);
      const convo = convos.find((c) => c.otherUser._id === activeId);
      setActiveUser(convo?.otherUser || null);
      markChatRead(activeId).catch(() => {});
    });
  }, [activeId, convos]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Socket event listeners
  useEffect(() => {
    if (!socket) return;

    const handleMessage = (msg) => {
      if (
        msg.senderId._id === activeId ||
        msg.senderId === activeId
      ) {
        setMessages((p) => [...p, msg]);
        markChatRead(activeId).catch(() => {});
        socket.emit("message:read", { senderId: activeId });
      }
      // Update conversation list
      setConvos((prev) => {
        const senderId = msg.senderId._id || msg.senderId;
        const existing = prev.find((c) => c.otherUser._id === senderId);
        if (existing) {
          return prev
            .map((c) =>
              c.otherUser._id === senderId
                ? { ...c, lastMessage: { text: msg.text, createdAt: msg.createdAt, senderId } }
                : c
            )
            .sort((a, b) => new Date(b.lastMessage.createdAt) - new Date(a.lastMessage.createdAt));
        }
        return prev;
      });
    };

    const handleTypingStart = ({ userId }) => {
      if (userId === activeId) setTyping(true);
    };
    const handleTypingStop = ({ userId }) => {
      if (userId === activeId) setTyping(false);
    };
    const handleRead = () => {
      setMessages((p) => p.map((m) => ({ ...m, isRead: true })));
    };

    socket.on("message:received", handleMessage);
    socket.on("typing:start", handleTypingStart);
    socket.on("typing:stop", handleTypingStop);
    socket.on("message:read", handleRead);

    return () => {
      socket.off("message:received", handleMessage);
      socket.off("typing:start", handleTypingStart);
      socket.off("typing:stop", handleTypingStop);
      socket.off("message:read", handleRead);
    };
  }, [socket, activeId]);

  const handleSend = () => {
    if (!text.trim() || !socket || !activeId) return;
    socket.emit("message:send", { receiverId: activeId, text: text.trim() }, (res) => {
      if (res.success) {
        setMessages((p) => [...p, res.message]);
        setText("");
        socket.emit("typing:stop", { receiverId: activeId });
      }
    });
  };

  const handleTyping = (e) => {
    setText(e.target.value);
    if (!socket || !activeId) return;
    socket.emit("typing:start", { receiverId: activeId });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit("typing:stop", { receiverId: activeId });
    }, 1500);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const timeStr = (d) => new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="chat-page">
      <div className={`chat-sidebar ${activeId ? "has-chat" : ""}`}>
        <div className="chat-sidebar-header">
          <h2>Messages</h2>
        </div>
        <div className="conversation-list">
          {loadingConvos ? (
            <div className="loader"><div className="spinner" /></div>
          ) : convos.length === 0 ? (
            <div className="notif-empty">No conversations yet. Connect with developers to start chatting!</div>
          ) : (
            convos.map((c) => (
              <div
                key={c.otherUser._id}
                className={`conversation-item ${activeId === c.otherUser._id ? "active" : ""}`}
                onClick={() => navigate(`/chat/${c.otherUser._id}`)}
              >
                <div className="avatar-container">
                  <img src={c.otherUser.photoUrl} alt="" className="avatar" />
                  {onlineUsers.has(c.otherUser._id) ? <div className="online-dot" /> : <div className="offline-dot" />}
                </div>
                <div className="conversation-info">
                  <div className="conversation-name">{c.otherUser.firstName} {c.otherUser.lastName}</div>
                  <div className="conversation-preview">{c.lastMessage.text}</div>
                </div>
                <div className="conversation-meta">
                  <div className="conversation-time">{timeStr(c.lastMessage.createdAt)}</div>
                  {c.unreadCount > 0 && <div className="unread-badge">{c.unreadCount}</div>}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className={`chat-main ${!activeId ? "" : ""} ${!activeId ? "no-chat-selected" : ""}`}>
        {!activeId ? (
          <div className="chat-empty">
            <div className="chat-empty-icon">💬</div>
            <p>Select a conversation to start chatting</p>
          </div>
        ) : (
          <>
            <div className="chat-header">
              <button className="btn btn-ghost btn-sm" onClick={() => navigate("/chat")} style={{ display: "none" }}>
                ←
              </button>
              {activeUser && (
                <>
                  <div className="avatar-container">
                    <img src={activeUser.photoUrl} alt="" className="avatar" />
                    {onlineUsers.has(activeId) ? <div className="online-dot" /> : <div className="offline-dot" />}
                  </div>
                  <div className="chat-header-info">
                    <h3>{activeUser.firstName} {activeUser.lastName}</h3>
                    {typing ? (
                      <div className="typing-indicator">typing...</div>
                    ) : (
                      <div className={`chat-header-status ${onlineUsers.has(activeId) ? "" : "offline"}`}>
                        {onlineUsers.has(activeId) ? "Online" : "Offline"}
                      </div>
                    )}
                  </div>
                </>
              )}
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setShowAi(!showAi)}
                style={{ marginLeft: "auto", fontSize: "0.85rem" }}
                title="Toggle AI Assistant"
              >
                🤖 AI
              </button>
            </div>

            <div className="chat-messages">
              {messages.map((m, i) => {
                const isMine = (m.senderId._id || m.senderId) === user._id;
                return (
                  <div key={m._id || i} className={`message-bubble ${isMine ? "message-sent" : "message-received"}`}>
                    <div>{m.text}</div>
                    <div className="message-time">
                      {timeStr(m.createdAt)}
                      {isMine && <span className="message-read">{m.isRead ? " ✓✓" : " ✓"}</span>}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <div className="chat-input-area">
              <textarea
                className="chat-input"
                placeholder="Type a message..."
                value={text}
                onChange={handleTyping}
                onKeyDown={handleKeyDown}
                rows={1}
              />
              <button className="send-btn" onClick={handleSend} disabled={!text.trim()}>
                ➤
              </button>
            </div>
          </>
        )}
      </div>

      <AnimatePresence>
        {showAi && <AiChatAssistant onClose={() => setShowAi(false)} />}
      </AnimatePresence>
    </div>
  );
}
