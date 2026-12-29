const express = require("express");
const profileRouter = express.Router();
const { userAuth } = require("../middlewares/userAuth");
const { blockDemo } = require("../middlewares/blockDemo");
const { validateUpdate } = require("../utils/helper");
const bcrypt = require("bcrypt");
const AppError = require("../utils/AppError");
const { upload } = require("../config/cloudinary");

// View own profile
profileRouter.get("/view", userAuth, async (req, res) => {
  res.json({
    success: true,
    data: req.user,
  });
});

// Update profile fields
profileRouter.patch("/update", userAuth, async (req, res, next) => {
  try {
    if (!validateUpdate(req.body)) {
      throw new AppError(
        "Invalid fields. Allowed: firstName, lastName, gender, skills, age, about, githubUrl, linkedinUrl, portfolioUrl",
        400,
      );
    }

    const user = req.user;
    Object.keys(req.body).forEach((field) => (user[field] = req.body[field]));
    await user.save();

    res.json({
      success: true,
      message: "Profile updated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
});

// Upload profile photo via Cloudinary
profileRouter.patch(
  "/photo",
  userAuth,
  blockDemo,
  upload.single("photo"),
  async (req, res, next) => {
    try {
      if (!req.file) {
        throw new AppError("No photo uploaded", 400);
      }

      const user = req.user;
      user.photoUrl = req.file.path; // Cloudinary URL
      await user.save();

      res.json({
        success: true,
        message: "Photo uploaded successfully",
        data: { photoUrl: user.photoUrl },
      });
    } catch (error) {
      next(error);
    }
  },
);

// Change password
profileRouter.patch("/changePassword", userAuth, blockDemo, async (req, res, next) => {
  try {
    const user = req.user;
    const { password, newPassword, confirmPassword } = req.body;

    if (!password || !newPassword || !confirmPassword) {
      throw new AppError("All password fields are required", 400);
    }

    const isValidPassword = await user.validatePassword(password);
    if (!isValidPassword) {
      throw new AppError("Current password is incorrect", 401);
    }

    if (password === newPassword) {
      throw new AppError("New password must be different from current", 400);
    }

    if (newPassword !== confirmPassword) {
      throw new AppError("New password and confirmation do not match", 400);
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    next(error);
  }
});

// Delete own account (authenticated)
profileRouter.delete("/delete", userAuth, blockDemo, async (req, res, next) => {
  try {
    await req.user.deleteOne();

    res.cookie("token", null, { expires: new Date(0), httpOnly: true });

    res.json({
      success: true,
      message: "Account deleted successfully",
    });
  } catch (error) {
    next(error);
  }
});

module.exports = profileRouter;
