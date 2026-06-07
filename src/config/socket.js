const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const Message = require("../models/message");
const ConnectionRequest = require("../models/connectionRequest");
const logger = require("./logger");

// In-memory map of online users: userId (string) → socketId
const onlineUsers = new Map();

let io;

/**
 * Initialize Socket.io on the HTTP server.
 * Sets up JWT auth middleware, presence tracking, and chat events.
 */
const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || "http://localhost:5173",
      credentials: true,
    },
    pingTimeout: 60000,
  });

  // ── Auth middleware: verify JWT before allowing socket connection ──
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.cookie
          ?.split("; ")
          .find((c) => c.startsWith("token="))
          ?.split("=")[1];

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.userId = user._id.toString();
      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Invalid or expired token"));
    }
  });

  // ── Connection handler ──
  io.on("connection", async (socket) => {
    const userId = socket.userId;

    logger.info(`Socket connected: ${userId} (${socket.id})`);

    // Track online status
    onlineUsers.set(userId, socket.id);
    await User.findByIdAndUpdate(userId, { isOnline: true });

    // Broadcast online status to all connected users
    io.emit("userOnline", { userId });

    // Join personal room for targeted events
    socket.join(`user:${userId}`);

    // ── Send message ──
    socket.on("message:send", async (data, callback) => {
      try {
        const { receiverId, text } = data;

        if (!receiverId || !text || !text.trim()) {
          return callback?.({ error: "Receiver ID and text are required" });
        }

        // Verify the users are connected (accepted connection)
        const connection = await ConnectionRequest.findOne({
          $or: [
            { fromUserId: userId, toUserId: receiverId, status: "accepted" },
            { fromUserId: receiverId, toUserId: userId, status: "accepted" },
          ],
        });

        if (!connection) {
          return callback?.({
            error: "You can only message connected users",
          });
        }

        // Save message to DB
        const message = await Message.create({
          senderId: userId,
          receiverId,
          text: text.trim(),
        });

        const populatedMessage = await Message.findById(message._id)
          .populate("senderId", "firstName lastName photoUrl")
          .populate("receiverId", "firstName lastName photoUrl");

        // Emit to receiver if online
        const receiverSocketId = onlineUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(`user:${receiverId}`).emit(
            "message:received",
            populatedMessage,
          );
        }

        // Acknowledge to sender with the saved message
        callback?.({ success: true, message: populatedMessage });
      } catch (err) {
        logger.error("Socket message:send error:", err);
        callback?.({ error: "Failed to send message" });
      }
    });

    // ── Typing indicators ──
    socket.on("typing:start", ({ receiverId }) => {
      if (onlineUsers.has(receiverId)) {
        io.to(`user:${receiverId}`).emit("typing:start", { userId });
      }
    });

    socket.on("typing:stop", ({ receiverId }) => {
      if (onlineUsers.has(receiverId)) {
        io.to(`user:${receiverId}`).emit("typing:stop", { userId });
      }
    });

    // ── Mark messages as read ──
    socket.on("message:read", async ({ senderId }) => {
      try {
        const now = new Date();
        await Message.updateMany(
          { senderId, receiverId: userId, isRead: false },
          { isRead: true, readAt: now },
        );

        // Notify the sender their messages were read
        if (onlineUsers.has(senderId)) {
          io.to(`user:${senderId}`).emit("message:read", {
            readBy: userId,
            readAt: now,
          });
        }
      } catch (err) {
        logger.error("Socket message:read error:", err);
      }
    });

    // ── Disconnect ──
    socket.on("disconnect", async () => {
      logger.info(`Socket disconnected: ${userId} (${socket.id})`);
      onlineUsers.delete(userId);

      await User.findByIdAndUpdate(userId, {
        isOnline: false,
        lastSeen: new Date(),
      });

      io.emit("userOffline", { userId, lastSeen: new Date() });
    });
  });

  logger.info("Socket.io initialized");
  return io;
};

/**
 * Get the Socket.io instance (used by route handlers for push notifications).
 */
const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized — call initializeSocket first");
  }
  return io;
};

/**
 * Get the map of currently online users.
 */
const getOnlineUsers = () => onlineUsers;

module.exports = { initializeSocket, getIO, getOnlineUsers };
