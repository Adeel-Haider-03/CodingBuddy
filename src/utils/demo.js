const crypto = require("crypto");
const bcrypt = require("bcrypt");
const User = require("../models/user");
const ConnectionRequest = require("../models/connectionRequest");
const Message = require("../models/message");
const Notification = require("../models/notification");

const DEMO_LIFETIME_MS = 24 * 60 * 60 * 1000;
const DEMO_ACCOUNT_TYPES = ["demo", "sample"];

const avatar = (initials, color) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="${color}"/><text x="48" y="58" font-family="sans-serif" font-size="32" fill="#fff" text-anchor="middle">${initials}</text></svg>`,
  );

// Fictional developers that demo visitors browse instead of real users.
// The first one starts out as a friend, the second has sent a request.
const SAMPLE_PROFILES = [
  ["Maya", "Sample", "#7c3aed", ["React", "Node.js", "MongoDB", "TypeScript"], "Frontend developer looking for a backend partner."],
  ["Omar", "Sample", "#0f766e", ["Node.js", "Docker", "PostgreSQL"], "Backend developer who enjoys clean APIs."],
  ["Lena", "Sample", "#b45309", ["React", "Tailwind CSS", "JavaScript"], "UI-focused developer building small, polished tools."],
  ["Bilal", "Sample", "#1d4ed8", ["Python", "Flask", "MongoDB"], "Python developer exploring AI-powered apps."],
  ["Sofia", "Sample", "#be185d", ["JavaScript", "Node.js", "Socket.io"], "Real-time apps and multiplayer side projects."],
  ["Kenji", "Sample", "#4d7c0f", ["Go", "Docker", "Kubernetes"], "Infrastructure developer who wants to try full stack."],
].map(([firstName, lastName, color, skills, about]) => ({
  firstName,
  lastName,
  skills,
  about: `${about} (Sample profile)`,
  emailId: `sample-${firstName.toLowerCase()}@example.com`,
  photoUrl: avatar(firstName[0], color),
}));

const isDemoWorld = (user) => DEMO_ACCOUNT_TYPES.includes(user.accountType);

/**
 * Mongo filter for the profiles a user may discover.
 * Demo visitors see only sample profiles; real users never see demo or sample ones.
 * Uses $nin so accounts created before accountType existed still count as real.
 */
const visibleTo = (user) =>
  isDemoWorld(user)
    ? { accountType: "sample" }
    : { accountType: { $nin: DEMO_ACCOUNT_TYPES } };

// Nobody knows these passwords, so the accounts can't be opened from the login form.
const unusablePassword = () =>
  bcrypt.hash(crypto.randomBytes(32).toString("base64"), 10);

const ensureSampleProfiles = async () => {
  const samples = [];
  for (const profile of SAMPLE_PROFILES) {
    let sample = await User.findOne({
      emailId: profile.emailId,
      accountType: "sample",
    });
    if (!sample) {
      try {
        sample = await User.create({
          ...profile,
          password: await unusablePassword(),
          accountType: "sample",
        });
      } catch (err) {
        // Another visitor created it at the same moment
        if (err.code !== 11000) throw err;
        sample = await User.findOne({
          emailId: profile.emailId,
          accountType: "sample",
        });
        if (!sample) throw err;
      }
    }
    samples.push(sample);
  }
  return samples;
};

/**
 * Create a private, temporary account with a friend, a short chat and a pending request.
 */
const createDemoUser = async () => {
  const [friend, requester] = await ensureSampleProfiles();

  const user = await User.create({
    firstName: "Demo",
    lastName: "Visitor",
    emailId: `demo-${crypto.randomUUID()}@example.com`,
    password: await unusablePassword(),
    photoUrl: avatar("D", "#334155"),
    about: "Exploring CodingBuddy with a temporary demo account.",
    skills: ["JavaScript", "React", "Node.js", "MongoDB"],
    accountType: "demo",
  });

  await ConnectionRequest.create({
    fromUserId: friend._id,
    toUserId: user._id,
    status: "accepted",
  });
  await ConnectionRequest.create({
    fromUserId: requester._id,
    toUserId: user._id,
    status: "interested",
  });
  await Notification.create({
    userId: user._id,
    fromUserId: requester._id,
    type: "connection_request",
    message: `${requester.firstName} ${requester.lastName} is interested in connecting with you`,
  });
  await Message.create({
    senderId: friend._id,
    receiverId: user._id,
    text: "Welcome to the demo! We matched because we both use React and Node.js.",
  });

  return user;
};

/**
 * Delete demo accounts older than DEMO_LIFETIME_MS and everything attached to them.
 */
const removeExpiredDemoUsers = async () => {
  const expired = await User.find({
    accountType: "demo",
    createdAt: { $lt: new Date(Date.now() - DEMO_LIFETIME_MS) },
  }).select("_id");
  if (expired.length === 0) return 0;

  const ids = expired.map((u) => u._id);
  await Promise.all([
    ConnectionRequest.deleteMany({
      $or: [{ fromUserId: { $in: ids } }, { toUserId: { $in: ids } }],
    }),
    Message.deleteMany({
      $or: [{ senderId: { $in: ids } }, { receiverId: { $in: ids } }],
    }),
    Notification.deleteMany({
      $or: [{ userId: { $in: ids } }, { fromUserId: { $in: ids } }],
    }),
  ]);
  // Users go last, so a failed cleanup is retried on the next run
  const { deletedCount } = await User.deleteMany({ _id: { $in: ids } });
  return deletedCount;
};

module.exports = {
  DEMO_LIFETIME_MS,
  createDemoUser,
  isDemoWorld,
  removeExpiredDemoUsers,
  visibleTo,
};
