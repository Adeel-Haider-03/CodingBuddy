import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getReceivedRequests, getSentRequests, getConnections, respondConnection } from "../services/api";
import { useSocket } from "../context/SocketContext";
import toast from "react-hot-toast";

export default function Connections() {
  const [tab, setTab] = useState("received");
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const { onlineUsers } = useSocket();
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([getReceivedRequests(), getSentRequests(), getConnections()])
      .then(([r, s, f]) => {
        setReceived(r.data.data);
        setSent(s.data.data);
        setFriends(f.data.data);
      })
      .catch(() => toast.error("Failed to load"))
      .finally(() => setLoading(false));
  }, []);

  const handleRespond = async (status, fromUserId) => {
    try {
      await respondConnection(status, fromUserId);
      setReceived((p) => p.filter((r) => r.fromUserId._id !== fromUserId));
      if (status === "accepted") toast.success("Connection accepted!");
      else toast("Request rejected");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  if (loading) return <div className="loader"><div className="spinner" /></div>;

  const tabs = { received, sent, friends };
  const data = tabs[tab];

  return (
    <div className="connections-page container">
      <h1>Connections</h1>
      <div className="tab-bar">
        {[
          ["received", `Received (${received.length})`],
          ["sent", `Sent (${sent.length})`],
          ["friends", `Friends (${friends.length})`],
        ].map(([key, label]) => (
          <button key={key} className={`tab-btn ${tab === key ? "active" : ""}`} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>
      {data.length === 0 ? (
        <div className="empty-feed"><div className="empty-feed-icon">📭</div><h2>No {tab} connections</h2></div>
      ) : (
        <div className="connection-list">
          {tab === "received" && received.map((r) => {
            const u = r.fromUserId;
            return (
              <div key={r._id} className="card connection-card">
                <div className="avatar-container">
                  <img src={u.photoUrl} alt="" className="avatar avatar-lg" />
                  {onlineUsers.has(u._id) ? <div className="online-dot" /> : <div className="offline-dot" />}
                </div>
                <div className="connection-info">
                  <h3>{u.firstName} {u.lastName}</h3>
                  <p>{u.skills?.slice(0, 3).join(", ")}</p>
                </div>
                <div className="connection-actions">
                  <button className="btn btn-success btn-sm" onClick={() => handleRespond("accepted", u._id)}>Accept</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => handleRespond("rejected", u._id)}>Reject</button>
                </div>
              </div>
            );
          })}
          {tab === "sent" && sent.map((r) => {
            const u = r.toUserId;
            return (
              <div key={r._id} className="card connection-card">
                <img src={u.photoUrl} alt="" className="avatar avatar-lg" />
                <div className="connection-info">
                  <h3>{u.firstName} {u.lastName}</h3>
                  <p style={{ color: "var(--accent)", fontSize: "0.78rem" }}>Pending...</p>
                </div>
              </div>
            );
          })}
          {tab === "friends" && friends.map((u) => (
            <div key={u._id} className="card connection-card" style={{ cursor: "pointer" }} onClick={() => navigate(`/chat/${u._id}`)}>
              <div className="avatar-container">
                <img src={u.photoUrl} alt="" className="avatar avatar-lg" />
                {onlineUsers.has(u._id) ? <div className="online-dot" /> : <div className="offline-dot" />}
              </div>
              <div className="connection-info">
                <h3>{u.firstName} {u.lastName}</h3>
                <p>{u.skills?.slice(0, 3).join(", ")}</p>
              </div>
              <button className="btn btn-primary btn-sm">Chat</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
