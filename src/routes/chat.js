const express = require("express");
const chatRouter = express.Router();
const { userAuth } = require("../middlewares/userAuth");
const Message = require("../models/message");
const ConnectionRequest = require("../models/connectionRequest");
const AppError = require("../utils/AppError");

// GET /api/v1/chat/conversations — list all conversations with last message
chatRouter.get("/conversations", userAuth, async (req, res, next) => {
  try {
    const userId = req.user._id;

    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [{ senderId: userId }, { receiverId: userId }],
        },
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: {
            $cond: [
              { $lt: ["$senderId", "$receiverId"] },
              { user1: "$senderId", user2: "$receiverId" },
              { user1: "$receiverId", user2: "$senderId" },
            ],
          },
          lastMessage: { $first: "$$ROOT" },
          unreadCount: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$receiverId", userId] },
                    { $eq: ["$isRead", false] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      { $sort: { "lastMessage.createdAt": -1 } },
      {
        $lookup: {
          from: "users",
          let: {
            sId: "$lastMessage.senderId",
            rId: "$lastMessage.receiverId",
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $ne: ["$_id", userId] },
                    {
                      $or: [
                        { $eq: ["$_id", "$$sId"] },
                        { $eq: ["$_id", "$$rId"] },
                      ],
                    },
                  ],
                },
              },
            },
            {
              $project: {
                firstName: 1,
                lastName: 1,
                photoUrl: 1,
                isOnline: 1,
                lastSeen: 1,
              },
            },
          ],
          as: "otherUser",
        },
      },
      { $unwind: "$otherUser" },
      {
        $project: {
          _id: 0,
          otherUser: 1,
          lastMessage: {
            text: "$lastMessage.text",
            createdAt: "$lastMessage.createdAt",
            senderId: "$lastMessage.senderId",
          },
          unreadCount: 1,
        },
      },
    ]);

    res.json({ success: true, data: conversations });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/chat/history/:userId — get messages with a specific user
chatRouter.get("/history/:userId", userAuth, async (req, res, next) => {
  try {
    const myId = req.user._id;
    const otherId = req.params.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const skip = (page - 1) * limit;

    // Verify connection exists
    const connection = await ConnectionRequest.findOne({
      $or: [
        { fromUserId: myId, toUserId: otherId, status: "accepted" },
        { fromUserId: otherId, toUserId: myId, status: "accepted" },
      ],
    });

    if (!connection) {
      throw new AppError("You can only view chat with connected users", 403);
    }

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: otherId },
        { senderId: otherId, receiverId: myId },
      ],
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("senderId", "firstName lastName photoUrl")
      .populate("receiverId", "firstName lastName photoUrl");

    const total = await Message.countDocuments({
      $or: [
        { senderId: myId, receiverId: otherId },
        { senderId: otherId, receiverId: myId },
      ],
    });

    res.json({
      success: true,
      data: messages.reverse(), // Return in chronological order
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/chat/read/:userId — mark all messages from user as read
chatRouter.patch("/read/:userId", userAuth, async (req, res, next) => {
  try {
    const result = await Message.updateMany(
      {
        senderId: req.params.userId,
        receiverId: req.user._id,
        isRead: false,
      },
      { isRead: true, readAt: new Date() },
    );

    res.json({
      success: true,
      message: `${result.modifiedCount} messages marked as read`,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = chatRouter;
