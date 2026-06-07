import { useState, useEffect } from "react";
import { getFeed, sendConnection } from "../services/api";
import { useSocket } from "../context/SocketContext";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

export default function Feed() {
  const [users, setUsers] = useState([]);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [direction, setDirection] = useState(0);
  const { onlineUsers } = useSocket();

  useEffect(() => {
    getFeed(1, 20)
      .then((r) => setUsers(r.data.data))
      .catch(() => toast.error("Failed to load feed"))
      .finally(() => setLoading(false));
  }, []);

  const handleAction = async (status) => {
    const user = users[idx];
    if (!user) return;
    setDirection(status === "interested" ? 1 : -1);
    try {
      await sendConnection(status, user._id);
      if (status === "interested") toast.success(`Interested in ${user.firstName}!`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Action failed");
    }
    setTimeout(() => setIdx((p) => p + 1), 300);
  };

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  const current = users[idx];

  return (
    <div className="feed-page container">
      <div className="feed-header">
        <h1>Discover Developers</h1>
        <p>Swipe right to connect, left to pass</p>
      </div>

      <div className="card-stack">
        <AnimatePresence mode="wait">
          {current ? (
            <motion.div
              key={current._id}
              className="swipe-card"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{
                opacity: 0,
                x: direction > 0 ? 300 : -300,
                rotate: direction * 15,
              }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            >
              <img src={current.photoUrl} alt={current.firstName} className="swipe-card-img" />
              <div className="swipe-card-body">
                <div className="swipe-card-name">
                  {current.firstName} {current.lastName}
                  {current.age && <span className="swipe-card-age">, {current.age}</span>}
                  {onlineUsers.has(current._id) && (
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--green)", display: "inline-block" }} />
                  )}
                  {current.matchScore > 0 && (
                    <span className="match-score">{current.matchScore} skills match</span>
                  )}
                </div>
                <p className="swipe-card-about">{current.about}</p>
                <div className="swipe-card-skills">
                  {current.skills?.slice(0, 6).map((s) => (
                    <span key={s} className="skill-tag">{s}</span>
                  ))}
                  {current.skills?.length > 6 && (
                    <span className="skill-tag" style={{ opacity: 0.6 }}>+{current.skills.length - 6}</span>
                  )}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div className="empty-feed" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="empty-feed-icon">🎉</div>
              <h2>You've seen everyone!</h2>
              <p>Check back later for new developers</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {current && (
        <div className="swipe-actions">
          <button className="swipe-btn pass" onClick={() => handleAction("ignored")} title="Pass">
            ✕
          </button>
          <button className="swipe-btn like" onClick={() => handleAction("interested")} title="Interested">
            ♥
          </button>
        </div>
      )}
    </div>
  );
}
