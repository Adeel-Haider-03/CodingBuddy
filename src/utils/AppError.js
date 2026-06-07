/**
 * Custom application error class that extends the native Error.
 * Provides HTTP status codes and operational vs programming error distinction.
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
    this.isOperational = true; // Operational errors are expected (e.g. bad input)

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
