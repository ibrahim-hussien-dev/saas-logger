const Developer = require("../models/Developer");

const apiKeyAuth = async (req, res, next) => {
  const apiKey = req.headers["x-api-key"] || req.query.apiKey;

  if (!apiKey) {
    res.status(401);
    return next(new Error("API Key is required"));
  }

  try {
    const developer = await Developer.findOne({ apiKey });
    if (!developer) {
      res.status(401);
      return next(new Error("Invalid API Key"));
    }
    req.developer = developer;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = apiKeyAuth;
