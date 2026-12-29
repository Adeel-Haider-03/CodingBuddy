const express = require("express");
const feedRouter = express.Router();
const { userAuth } = require("../middlewares/userAuth");
const User = require("../models/user");
const ConnectionRequest = require("../models/connectionRequest");
const { visibleTo } = require("../utils/demo");

const SAFE_DATA = "firstName lastName photoUrl about skills age gender";

feedRouter.get("/", userAuth, async (req, res, next) => {
  try {
    const loggedInUser = req.user;

    let page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 10;
    limit = Math.min(limit, 50); // Cap at 50
    const skip = (page - 1) * limit;

    // Get all users who have any connection relationship with logged-in user
    const connections = await ConnectionRequest.find({
      $or: [{ fromUserId: loggedInUser._id }, { toUserId: loggedInUser._id }],
    }).select("fromUserId toUserId");

    const hideFromFeed = new Set();
    connections.forEach((conn) => {
      hideFromFeed.add(conn.fromUserId.toString());
      hideFromFeed.add(conn.toUserId.toString());
    });

    // Skill-matching: sort by number of overlapping skills
    const userSkills = loggedInUser.skills || [];

    let feed;
    if (userSkills.length > 0) {
      // Use aggregation pipeline for skill-based ranking
      feed = await User.aggregate([
        {
          $match: {
            ...visibleTo(loggedInUser),
            _id: {
              $nin: [...Array.from(hideFromFeed).map((id) => {
                const mongoose = require("mongoose");
                return new mongoose.Types.ObjectId(id);
              })],
              $ne: loggedInUser._id,
            },
          },
        },
        {
          // Count how many skills overlap with logged-in user
          $addFields: {
            matchScore: {
              $size: {
                $ifNull: [
                  { $setIntersection: ["$skills", userSkills] },
                  [],
                ],
              },
            },
          },
        },
        { $sort: { matchScore: -1, createdAt: -1 } }, // Best matches first
        { $skip: skip },
        { $limit: limit },
        {
          $project: {
            firstName: 1,
            lastName: 1,
            photoUrl: 1,
            about: 1,
            skills: 1,
            age: 1,
            gender: 1,
            matchScore: 1,
            isOnline: 1,
            lastSeen: 1,
            githubUrl: 1,
            linkedinUrl: 1,
            portfolioUrl: 1,
          },
        },
      ]);
    } else {
      // No skills — fall back to regular query
      feed = await User.find({
        ...visibleTo(loggedInUser),
        _id: {
          $nin: Array.from(hideFromFeed),
          $ne: loggedInUser._id,
        },
      })
        .select(SAFE_DATA + " isOnline lastSeen githubUrl linkedinUrl portfolioUrl")
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });
    }

    // Get total count for pagination metadata
    const totalCount = await User.countDocuments({
      ...visibleTo(loggedInUser),
      _id: {
        $nin: Array.from(hideFromFeed),
        $ne: loggedInUser._id,
      },
    });

    res.json({
      success: true,
      data: feed,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = feedRouter;
