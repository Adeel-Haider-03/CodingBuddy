const express = require("express");
const userRouter = express.Router();
const { userAuth } = require("../middlewares/userAuth");
const ConnectionRequest = require("../models/connectionRequest");

const SAFE_DATA =
  "firstName lastName photoUrl about age gender skills isOnline lastSeen githubUrl linkedinUrl portfolioUrl";

userRouter.get("/requests/received", userAuth, async (req, res, next) => {
  try {
    const requests = await ConnectionRequest.find({
      toUserId: req.user._id,
      status: "interested",
    }).populate("fromUserId", SAFE_DATA);

    res.json({
      success: true,
      data: requests,
      count: requests.length,
    });
  } catch (error) {
    next(error);
  }
});

userRouter.get("/requests/sent", userAuth, async (req, res, next) => {
  try {
    const requests = await ConnectionRequest.find({
      fromUserId: req.user._id,
      status: "interested",
    }).populate("toUserId", SAFE_DATA);

    res.json({
      success: true,
      data: requests,
      count: requests.length,
    });
  } catch (error) {
    next(error);
  }
});

userRouter.get("/connections", userAuth, async (req, res, next) => {
  try {
    const loggedInUser = req.user;

    const connections = await ConnectionRequest.find({
      $or: [
        { fromUserId: loggedInUser._id, status: "accepted" },
        { toUserId: loggedInUser._id, status: "accepted" },
      ],
    }).populate("toUserId fromUserId", SAFE_DATA);

    const friends = connections.map((conn) =>
      conn.fromUserId._id.equals(loggedInUser._id)
        ? conn.toUserId
        : conn.fromUserId,
    );

    res.json({
      success: true,
      data: friends,
      count: friends.length,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = userRouter;
