import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { demoLogin } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function DemoButton({ className, style }) {
  const [loading, setLoading] = useState(false);
  const { fetchUser } = useAuth();
  const navigate = useNavigate();

  const startDemo = async () => {
    setLoading(true);
    try {
      await demoLogin();
      await fetchUser();
      navigate("/feed");
    } catch (err) {
      toast.error(err.response?.data?.message || "The demo couldn't start. Please try again.");
      setLoading(false);
    }
  };

  return (
    <button type="button" className={className} style={style} onClick={startDemo} disabled={loading}>
      {loading ? "Starting demo..." : "Try the Demo"}
    </button>
  );
}
