require("dotenv").config();
const mongoose = require("mongoose");
const logger = require("./logger");

const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 3000;

/**
 * Connect to MongoDB with retry logic.
 * Retries up to MAX_RETRIES times with RETRY_DELAY_MS between attempts.
 * Logs connection events and indexes DB performance.
 */
const connectDB = async (retryCount = 0) => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    logger.info(`MongoDB connected: ${conn.connection.host}`);

    // Connection event listeners
    mongoose.connection.on("error", (err) => {
      logger.error("MongoDB connection error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      logger.warn("MongoDB disconnected. Mongoose will auto-reconnect...");
    });

    mongoose.connection.on("reconnected", () => {
      logger.info("MongoDB reconnected");
    });
  } catch (error) {
    logger.error(
      `MongoDB connection failed (attempt ${retryCount + 1}/${MAX_RETRIES}):`,
      error.message
    );

    if (retryCount < MAX_RETRIES - 1) {
      logger.info(
        `Retrying MongoDB connection in ${RETRY_DELAY_MS / 1000}s...`
      );
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      return connectDB(retryCount + 1);
    }

    logger.error("All MongoDB connection attempts failed. Exiting.");
    process.exit(1);
  }
};

module.exports = connectDB;
