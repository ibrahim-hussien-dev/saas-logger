const Developer = require("../models/Developer");
const generateToken = require("../utils/generateToken");

// @desc    Register a new developer
// @route   POST /api/v1/auth/register
// @access  Public
const registerDeveloper = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const developerExists = await Developer.findOne({ email });
    if (developerExists) {
      res.status(400);
      throw new Error("Developer already exists");
    }

    const developer = await Developer.create({
      username,
      email,
      password,
    });

    if (developer) {
      res.status(201).json({
        _id: developer._id,
        username: developer.username,
        email: developer.email,
        apiKey: developer.apiKey,
        token: generateToken(developer._id),
      });
    } else {
      res.status(400);
      throw new Error("Invalid developer data");
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Auth developer & get token
// @route   POST /api/v1/auth/login
// @access  Public
const loginDeveloper = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const developer = await Developer.findOne({ email }).select("+password");

    if (developer && (await developer.matchPassword(password))) {
      res.json({
        _id: developer._id,
        username: developer.username,
        email: developer.email,
        apiKey: developer.apiKey,
        token: generateToken(developer._id),
      });
    } else {
      res.status(401);
      throw new Error("Invalid email or password");
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get developer profile
// @route   GET /api/v1/auth/me
// @access  Private
const getDeveloperProfile = async (req, res, next) => {
  try {
    const developer = await Developer.findById(req.developer._id);

    if (developer) {
      res.json({
        _id: developer._id,
        username: developer.username,
        email: developer.email,
        apiKey: developer.apiKey,
      });
    } else {
      res.status(404);
      throw new Error("Developer not found");
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Logout developer
// @route   POST /api/v1/auth/logout
// @access  Public
const logoutDeveloper = (req, res) => {
  // In a token based stateless approach, logout is typically handled client side by removing the token
  // If we were using cookies we would clear it here.
  res.json({ message: "Logged out successfully" });
};

module.exports = {
  registerDeveloper,
  loginDeveloper,
  getDeveloperProfile,
  logoutDeveloper,
};
