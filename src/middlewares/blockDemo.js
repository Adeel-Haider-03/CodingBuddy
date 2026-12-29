const AppError = require("../utils/AppError");

/** Express middleware: use after userAuth on actions a demo account shouldn't perform. */
const blockDemo = (req, res, next) => {
  if (req.user.accountType === "demo") {
    return next(new AppError("This is turned off in the demo", 403));
  }
  next();
};

module.exports = { blockDemo };
