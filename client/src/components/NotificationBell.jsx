import { useState, useEffect, useRef } from "react";
import { useSocket } from "../context/SocketContext";
import { getNotifications, getUnreadCount, markAllRead } from "../services/api";

export default function NotificationBell() {
  const { socket } = useSocket();
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [count, setCount] = useState(0);
  const ref = useRef();

  useEffect(() => {
    getUnreadCount().then((r) => setCount(r.data.data.count)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handler = (n) => {
      setNotifs((p) => [n, ...p]);
      setCount((p) => p + 1);
    };
    socket.on("notification:new", handler);
    return () => socket.off("notification:new", handler);
  }, [socket]);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleOpen = async () => {
    setOpen(!open);
    if (!open) {
      try {
        const res = await getNotifications();
        setNotifs(res.data.data);
      } catch {}
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllRead();
      setCount(0);
      setNotifs((p) => p.map((n) => ({ ...n, isRead: true })));
    } catch {}
  };

  const timeAgo = (d) => {
    const s = Math.floor((Date.now() - new Date(d)) / 1000);
    if (s < 60) return "just now";
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    return `${Math.floor(s / 86400)}d ago`;
  };

  return (
    <div className="notif-container" ref={ref}>
      <button className="nav-link" onClick={handleOpen} style={{ position: "relative" }}>
        🔔
        {count > 0 && <span className="notif-badge">{count > 9 ? "9+" : count}</span>}
      </button>
      {open && (
        <div className="notif-dropdown">
          <div className="notif-header">
            <h3>Notifications</h3>
            {count > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={handleMarkAll}>
                Mark all read
              </button>
            )}
          </div>
          {notifs.length === 0 ? (
            <div className="notif-empty">No notifications yet</div>
          ) : (
            notifs.map((n) => (
              <div key={n._id} className={`notif-item ${!n.isRead ? "unread" : ""}`}>
                <img
                  src={n.fromUserId?.photoUrl || "/default-avatar.png"}
                  alt=""
                  className="avatar"
                  style={{ width: 36, height: 36, flexShrink: 0 }}
                />
                <div>
                  <div className="notif-text">{n.message}</div>
                  <div className="notif-time">{timeAgo(n.createdAt)}</div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
