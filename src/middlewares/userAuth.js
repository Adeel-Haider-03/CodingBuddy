const User = require("../models/user");
const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");

/**
 * Express middleware: authenticates requests via JWT cookie.
 * Attaches the full user document to req.user on success.
 */
const userAuth = async (req, res, next) => {
  try {
    const { token } = req.cookies;

    if (!token) {
      return next(new AppError("Session expired, please login", 401));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const user = await User.findById(decoded.id);

    if (!user) {
      return next(new AppError("User no longer exists", 401));
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return next(new AppError("Invalid token, please login again", 401));
    }
    if (error.name === "TokenExpiredError") {
      return next(new AppError("Token expired, please login again", 401));
    }
    return next(new AppError("Authentication failed", 401));
  }
};

module.exports = { userAuth };
