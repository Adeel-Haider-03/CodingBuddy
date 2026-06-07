const { v4: uuidv4 } = require("uuid");
const logger = require("../config/logger");

/**
 * Attaches a unique request ID to every incoming request.
 * Enables tracing a request through logs, errors, and responses.
 * The ID is also sent back in the X-Request-Id response header.
 */
const requestId = (req, res, next) => {
  const id = req.headers["x-request-id"] || uuidv4();
  req.requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
};

/**
 * Morgan token for request ID — use :requestId in format strings.
 */
const morganRequestId = (morgan) => {
  morgan.token("requestId", (req) => req.requestId || "-");
};

module.exports = { requestId, morganRequestId };
