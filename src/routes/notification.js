const express = require("express");
const notificationRouter = express.Router();
const { userAuth } = require("../middlewares/userAuth");
const Notification = require("../models/notification");

// GET /api/v1/notifications — fetch paginated notifications
notificationRouter.get("/", userAuth, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    const skip = (page - 1) * limit;

    const notifications = await Notification.find({ userId: req.user._id })
      .populate("fromUserId", "firstName lastName photoUrl")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Notification.countDocuments({ userId: req.user._id });

    res.json({
      success: true,
      data: notifications,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/notifications/unread-count
notificationRouter.get("/unread-count", userAuth, async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({
      userId: req.user._id,
      isRead: false,
    });

    res.json({ success: true, data: { count } });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/notifications/read-all — mark all as read
notificationRouter.patch("/read-all", userAuth, async (req, res, next) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { isRead: true },
    );

    res.json({ success: true, message: "All notifications marked as read" });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/notifications/:id/read — mark single notification as read
notificationRouter.patch("/:id/read", userAuth, async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { isRead: true },
      { new: true },
    );

    if (!notification) {
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });
    }

    res.json({ success: true, data: notification });
  } catch (error) {
    next(error);
  }
});

module.exports = notificationRouter;
