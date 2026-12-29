require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const path = require("path");

const app = express();

// The app runs behind one proxy (Nginx or the host's load balancer). Without this,
// every visitor shares the proxy's IP address and therefore one rate limit.
app.set("trust proxy", 1);

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true,
  }),
);

const {
  notFoundHandler,
  globalErrorHandler,
} = require("./middlewares/errorHandler");
const { apiLimiter } = require("./middlewares/rateLimiter");
const { requestId, morganRequestId } = require("./middlewares/requestId");

// ── Request ID (correlation) ──
app.use(requestId);

// ── Security ──
app.use(helmet());

// ── Body parsing ──
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// ── Compression ──
app.use(compression());

// ── Request logging (with request ID) ──
if (process.env.NODE_ENV !== "test") {
  morganRequestId(morgan);
  app.use(morgan(":method :url :status :response-time ms [:requestId]"));
}

// ── Rate limiting ──
app.use("/api", apiLimiter);

// ── Health check ──
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "CodingBuddy API is running",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ── API Routes (v1) ──
app.use("/api/v1/auth", require("./routes/auth"));
app.use("/api/v1/profile", require("./routes/profile"));
app.use("/api/v1/connection", require("./routes/connection"));
app.use("/api/v1/user", require("./routes/userRequests"));
app.use("/api/v1/feed", require("./routes/feed"));
app.use("/api/v1/chat", require("./routes/chat"));
app.use("/api/v1/notifications", require("./routes/notification"));
app.use("/api/v1/ai", require("./routes/ai"));

// ── Serve React frontend in production ──
/*if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../client/dist")));
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../client/dist/index.html"));
  });
}
*/

// ── Error handling ──
app.use(notFoundHandler);
app.use(globalErrorHandler);

module.exports = app;
