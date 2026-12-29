const cron = require("node-cron");
const ConnectionRequest = require("../models/connectionRequest");
const Notification = require("../models/notification");
const User = require("../models/user");
const Message = require("../models/message");
const { removeExpiredDemoUsers } = require("../utils/demo");
const logger = require("../config/logger");

const initCronJobs = () => {
  // ── 1. Clean stale connection requests — Daily at 2:00 AM ──
  // Auto-reject "interested" requests older than 7 days
  cron.schedule("0 2 * * *", async () => {
    try {
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

      const result = await ConnectionRequest.updateMany(
        { status: "interested", createdAt: { $lt: sevenDaysAgo } },
        { status: "rejected" },
      );

      logger.info(
        `[CRON] Stale requests cleanup: ${result.modifiedCount} requests auto-rejected`,
      );
    } catch (err) {
      logger.error("[CRON] Stale requests cleanup failed:", err);
    }
  });

  // ── 2. Mark inactive users — Daily at 3:00 AM ──
  // Users who haven't been seen in 30 days get marked offline
  cron.schedule("0 3 * * *", async () => {
    try {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

      const result = await User.updateMany(
        { lastSeen: { $lt: thirtyDaysAgo }, isOnline: true },
        { isOnline: false },
      );

      logger.info(
        `[CRON] Inactive users: ${result.modifiedCount} users marked offline`,
      );
    } catch (err) {
      logger.error("[CRON] Inactive users cleanup failed:", err);
    }
  });

  // ── 3. Clean old read notifications — Every Sunday at 4:00 AM ──
  cron.schedule("0 4 * * 0", async () => {
    try {
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

      const result = await Notification.deleteMany({
        isRead: true,
        createdAt: { $lt: thirtyDaysAgo },
      });

      logger.info(
        `[CRON] Old notifications cleanup: ${result.deletedCount} notifications deleted`,
      );
    } catch (err) {
      logger.error("[CRON] Notification cleanup failed:", err);
    }
  });

  // ── 4. Platform stats — Daily at midnight ──
  cron.schedule("0 0 * * *", async () => {
    try {
      const [totalUsers, totalConnections, totalMessages, activeToday] =
        await Promise.all([
          User.countDocuments(),
          ConnectionRequest.countDocuments({ status: "accepted" }),
          Message.countDocuments(),
          User.countDocuments({
            lastSeen: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
          }),
        ]);

      logger.info(
        `[CRON] Daily Stats — Users: ${totalUsers}, Connections: ${totalConnections}, Messages: ${totalMessages}, Active Today: ${activeToday}`,
      );
    } catch (err) {
      logger.error("[CRON] Daily stats failed:", err);
    }
  });

  // ── 5. Remove expired demo accounts — Every hour ──
  cron.schedule("0 * * * *", async () => {
    try {
      const removed = await removeExpiredDemoUsers();
      logger.info(`[CRON] Demo cleanup: ${removed} accounts removed`);
    } catch (err) {
      logger.error("[CRON] Demo cleanup failed:", err);
    }
  });

  logger.info("[CRON] All cron jobs scheduled successfully");
};

module.exports = { initCronJobs };
