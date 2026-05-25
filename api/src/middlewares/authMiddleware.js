const jwt = require("jsonwebtoken");
const Developer = require("../models/Developer");

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "default_secret_for_development"
      );
      req.developer = await Developer.findById(decoded.id).select("-password");
      next();
    } catch (error) {
      res.status(401);
      next(new Error("Not authorized, token failed"));
    }
  }

  if (!token) {
    res.status(401);
    next(new Error("Not authorized, no token"));
  }
};

module.exports = { protect };
