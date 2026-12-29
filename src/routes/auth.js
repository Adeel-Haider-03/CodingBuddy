const express = require("express");
const authRouter = express.Router();
const { validateSignupData, validateLoginData } = require("../utils/helper");
const bcrypt = require("bcrypt");
const User = require("../models/user");
const AppError = require("../utils/AppError");
const { authLimiter } = require("../middlewares/rateLimiter");
const { createDemoUser, DEMO_LIFETIME_MS } = require("../utils/demo");

// Rate limit auth endpoints
authRouter.use(authLimiter);

authRouter.post("/signup", async (req, res, next) => {
  try {
    validateSignupData(req.body);

    const { firstName, lastName, emailId, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ emailId });
    if (existingUser) {
      throw new AppError("Email is already registered", 409);
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const user = new User({
      firstName,
      lastName,
      emailId,
      password: hashPassword,
    });

    const savedUser = await user.save();
    const token = await savedUser.getJWT();

    res.cookie("token", token, {
      expires: new Date(Date.now() + 7 * 24 * 3600000), // 7 days
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    });

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: savedUser,
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/login", async (req, res, next) => {
  try {
    validateLoginData(req.body);

    const { emailId, password } = req.body;
    const user = await User.findOne({ emailId }).select("+password");

    if (!user) {
      throw new AppError("Invalid email or password", 401);
    }

    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      throw new AppError("Invalid email or password", 401);
    }

    const token = await user.getJWT();

    res.cookie("token", token, {
      expires: new Date(Date.now() + 7 * 24 * 3600000),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    });

    res.json({
      success: true,
      message: "Login successful",
      data: user,
    });
  } catch (error) {
    next(error);
  }
});

// One-click demo: signs the visitor in to their own temporary account
authRouter.post("/demo", async (req, res, next) => {
  try {
    const user = await createDemoUser();
    const token = await user.getJWT();

    res.cookie("token", token, {
      expires: new Date(Date.now() + DEMO_LIFETIME_MS),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    });

    res.status(201).json({
      success: true,
      message: "Demo account ready",
      data: user,
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/logout", (req, res) => {
  res.cookie("token", null, {
    expires: new Date(0),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });

  res.json({
    success: true,
    message: "Logged out successfully",
  });
});

module.exports = authRouter;
