const jwt = require("jsonwebtoken");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "default_secret_for_development", {
    expiresIn: "30d",
  });
};

module.exports = generateToken;
