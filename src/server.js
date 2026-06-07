const http = require("http");
const mongoose = require("mongoose");
const app = require("./app");
const connectDB = require("./config/database");
const { initializeSocket } = require("./config/socket");
const { initCronJobs } = require("./cron/cronJobs");
const logger = require("./config/logger");

const PORT = process.env.PORT || 3000;

// Create HTTP server (needed for Socket.io — can't use app.listen)
const server = http.createServer(app);

// Attach Socket.io to the HTTP server
initializeSocket(server);

// Connect to MongoDB, then start listening
connectDB()
  .then(() => {
    // Start cron jobs after DB is connected
    initCronJobs();

    server.listen(PORT, () => {
      logger.info(
        `🚀 Server running on port ${PORT} in ${process.env.NODE_ENV || "development"} mode`,
      );
      logger.info(`📡 Socket.io ready for connections`);
      logger.info(`🔗 API: http://localhost:${PORT}/api/v1`);
    });
  })
  .catch((err) => {
    logger.error("Failed to start server:", err);
    process.exit(1);
  });

// ── Graceful shutdown ──
const shutdown = (signal) => {
  logger.info(`${signal} received. Shutting down gracefully...`);
  server.close(() => {
    mongoose.connection.close(false).then(() => {
      logger.info("MongoDB connection closed");
      process.exit(0);
    });
  });

  // Force exit after 10 seconds
  setTimeout(() => {
    logger.error("Forced shutdown after timeout");
    process.exit(1);
  }, 10000);
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// Handle unhandled rejections
process.on("unhandledRejection", (err) => {
  logger.error("Unhandled Rejection:", err);
  shutdown("UNHANDLED_REJECTION");
});
