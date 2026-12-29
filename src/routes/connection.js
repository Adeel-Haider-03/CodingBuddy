const express = require("express");
const connectionRouter = express.Router();
const { userAuth } = require("../middlewares/userAuth");
const ConnectionRequest = require("../models/connectionRequest");
const Notification = require("../models/notification");
const User = require("../models/user");
const AppError = require("../utils/AppError");
const { isDemoWorld } = require("../utils/demo");
const { getIO, getOnlineUsers } = require("../config/socket");

// Send connection request (interested / ignored)
connectionRouter.post(
  "/send/:status/:toUserId",
  userAuth,
  async (req, res, next) => {
    try {
      const fromUser = req.user;
      const { status, toUserId } = req.params;

      const allowedStatus = ["interested", "ignored"];
      if (!allowedStatus.includes(status)) {
        throw new AppError(
          "Invalid status. Allowed: interested, ignored",
          400,
        );
      }

      const toUser = await User.findById(toUserId);
      // Demo and real accounts can't reach each other
      if (!toUser || isDemoWorld(toUser) !== isDemoWorld(fromUser)) {
        throw new AppError("User not found", 404);
      }

      // Check for existing connection in either direction
      const existing = await ConnectionRequest.findOne({
        $or: [
          { fromUserId: fromUser._id, toUserId: toUser._id },
          { fromUserId: toUser._id, toUserId: fromUser._id },
        ],
      });

      if (existing) {
        throw new AppError("Connection already exists between these users", 400);
      }

      const connectionRequest = await ConnectionRequest.create({
        fromUserId: fromUser._id,
        toUserId: toUser._id,
        status,
      });

      // Push real-time notification if status is "interested"
      if (status === "interested") {
        const notification = await Notification.create({
          userId: toUser._id,
          fromUserId: fromUser._id,
          type: "connection_request",
          message: `${fromUser.firstName} ${fromUser.lastName} is interested in connecting with you`,
        });

        try {
          const io = getIO();
          const onlineUsers = getOnlineUsers();
          if (onlineUsers.has(toUserId)) {
            const populated = await notification.populate(
              "fromUserId",
              "firstName lastName photoUrl",
            );
            io.to(`user:${toUserId}`).emit(
              "notification:new",
              populated,
            );
          }
        } catch (socketErr) {
          // Socket not initialized yet — notification saved to DB anyway
        }
      }

      res.status(201).json({
        success: true,
        message:
          status === "interested"
            ? `Connection request sent to ${toUser.firstName}`
            : `${toUser.firstName} ignored`,
        data: connectionRequest,
      });
    } catch (error) {
      next(error);
    }
  },
);

// Respond to a connection request (accepted / rejected)
connectionRouter.post(
  "/respond/:status/:requestId",
  userAuth,
  async (req, res, next) => {
    try {
      const loggedInUser = req.user;
      const { status, requestId } = req.params;

      const allowedStatus = ["accepted", "rejected"];
      if (!allowedStatus.includes(status)) {
        throw new AppError("Invalid status. Allowed: accepted, rejected", 400);
      }

      // Find the pending request where current user is the recipient
      const connectionRequest = await ConnectionRequest.findOne({
        fromUserId: requestId,
        toUserId: loggedInUser._id,
        status: "interested",
      });

      if (!connectionRequest) {
        throw new AppError("Connection request not found", 404);
      }

      connectionRequest.status = status;
      await connectionRequest.save();

      // Push notification on acceptance
      if (status === "accepted") {
        const notification = await Notification.create({
          userId: connectionRequest.fromUserId,
          fromUserId: loggedInUser._id,
          type: "connection_accepted",
          message: `${loggedInUser.firstName} ${loggedInUser.lastName} accepted your connection request!`,
        });

        try {
          const io = getIO();
          const onlineUsers = getOnlineUsers();
          const targetId = connectionRequest.fromUserId.toString();
          if (onlineUsers.has(targetId)) {
            const populated = await notification.populate(
              "fromUserId",
              "firstName lastName photoUrl",
            );
            io.to(`user:${targetId}`).emit(
              "notification:new",
              populated,
            );
          }
        } catch (socketErr) {
          // Socket not initialized — notification saved to DB
        }
      }

      res.json({
        success: true,
        message: `Connection request ${status}`,
        data: connectionRequest,
      });
    } catch (error) {
      next(error);
    }
  },
);

module.exports = connectionRouter;
