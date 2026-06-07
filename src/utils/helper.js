const validator = require("validator");

const validateSignupData = (reqData) => {
  const { firstName, lastName, emailId, password } = reqData;

  if (!firstName || firstName.trim().length < 2) {
    throw new Error("First name is required (min 2 characters)");
  }
  if (!lastName || lastName.trim().length < 2) {
    throw new Error("Last name is required (min 2 characters)");
  }
  if (!emailId || !validator.isEmail(emailId)) {
    throw new Error("Valid email is required");
  }
  if (!password || !validator.isStrongPassword(password)) {
    throw new Error(
      "Password must have 8+ chars, uppercase, lowercase, number, and symbol",
    );
  }
  return true;
};

const validateLoginData = (reqData) => {
  const { emailId, password } = reqData;

  if (!emailId || !validator.isEmail(emailId)) {
    throw new Error("Valid email is required");
  }
  if (!password) {
    throw new Error("Password is required");
  }
  return true;
};

const validateUpdate = (reqData) => {
  const allowedFields = [
    "firstName",
    "lastName",
    "gender",
    "skills",
    "age",
    "about",
    "githubUrl",
    "linkedinUrl",
    "portfolioUrl",
  ];

  const isAllowed = Object.keys(reqData).every((field) =>
    allowedFields.includes(field),
  );
  return isAllowed;
};

module.exports = { validateSignupData, validateLoginData, validateUpdate };
