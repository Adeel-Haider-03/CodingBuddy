const mongoose = require("mongoose");
const validator = require("validator");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
      minLength: [2, "First name must be at least 2 characters"],
      maxLength: [30, "First name cannot exceed 30 characters"],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      minLength: [2, "Last name must be at least 2 characters"],
      maxLength: [30, "Last name cannot exceed 30 characters"],
      trim: true,
    },
    emailId: {
      type: String,
      unique: true,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      validate: {
        validator: (value) => validator.isEmail(value),
        message: "Please enter a valid email address",
      },
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      validate: {
        validator: (value) => validator.isStrongPassword(value),
        message:
          "Password must contain at least 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 symbol",
      },
    },
    age: {
      type: Number,
      min: [18, "Must be at least 18 years old"],
      max: [100, "Age cannot exceed 100"],
    },
    gender: {
      type: String,
      enum: {
        values: ["male", "female", "other"],
        message: "{VALUE} is not a valid gender",
      },
    },
    photoUrl: {
      type: String,
      default:
        "https://res.cloudinary.com/demo/image/upload/v1/samples/people/smiling-man.jpg",
    },
    about: {
      type: String,
      maxLength: [500, "About section cannot exceed 500 characters"],
      default: "Hey there! I'm a developer looking to connect.",
    },
    skills: {
      type: [String],
      validate: {
        validator: (v) => v.length <= 15,
        message: "Cannot have more than 15 skills",
      },
    },
    githubUrl: {
      type: String,
      trim: true,
      validate: {
        validator: (v) => !v || validator.isURL(v),
        message: "Please enter a valid URL",
      },
    },
    linkedinUrl: {
      type: String,
      trim: true,
      validate: {
        validator: (v) => !v || validator.isURL(v),
        message: "Please enter a valid URL",
      },
    },
    portfolioUrl: {
      type: String,
      trim: true,
      validate: {
        validator: (v) => !v || validator.isURL(v),
        message: "Please enter a valid URL",
      },
    },
    // "demo" = temporary visitor account, "sample" = fictional profile shown in the demo
    accountType: {
      type: String,
      enum: ["real", "demo", "sample"],
      default: "real",
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);

// Virtual: full name
userSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Ensure virtuals are included in JSON/Object output
userSchema.set("toJSON", { virtuals: true });
userSchema.set("toObject", { virtuals: true });

// Strip password from all JSON responses automatically
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  return user;
};

// Generate JWT token
userSchema.methods.getJWT = async function () {
  const token = jwt.sign({ id: this._id }, process.env.JWT_SECRET_KEY, {
    expiresIn: "7d",
  });
  return token;
};

// Validate password against stored hash
userSchema.methods.validatePassword = async function (userInputPassword) {
  return await bcrypt.compare(userInputPassword, this.password);
};

// Index for feed queries and search
userSchema.index({ skills: 1 });

const User = mongoose.model("User", userSchema);

module.exports = User;
