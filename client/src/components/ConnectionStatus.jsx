import { useSocket } from "../context/SocketContext";

/**
 * Small banner that shows when the WebSocket connection is lost/reconnecting.
 * Auto-hides when connected. Helps users understand real-time status.
 */
export default function ConnectionStatus() {
  const { connectionState } = useSocket();

  if (connectionState === "connected") return null;

  return (
    <div style={{
      position: "fixed",
      bottom: "1rem",
      left: "50%",
      transform: "translateX(-50%)",
      padding: "0.6rem 1.5rem",
      borderRadius: "var(--radius-full)",
      fontSize: "0.8rem",
      fontWeight: 500,
      display: "flex",
      alignItems: "center",
      gap: "0.5rem",
      zIndex: 1000,
      backdropFilter: "blur(10px)",
      ...(connectionState === "reconnecting"
        ? {
            background: "rgba(255, 165, 0, 0.15)",
            color: "#ffa500",
            border: "1px solid rgba(255, 165, 0, 0.3)",
          }
        : {
            background: "rgba(255, 107, 107, 0.15)",
            color: "var(--red)",
            border: "1px solid rgba(255, 107, 107, 0.3)",
          }),
    }}>
      <span style={{
        width: 8, height: 8, borderRadius: "50%",
        background: connectionState === "reconnecting" ? "#ffa500" : "var(--red)",
        animation: connectionState === "reconnecting" ? "pulse-green 1.5s ease infinite" : "none",
      }} />
      {connectionState === "reconnecting" ? "Reconnecting..." : "Connection lost"}
    </div>
  );
}
