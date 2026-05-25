const Log = require("../models/Log");
const Application = require("../models/Application");

// @desc    Ingest a new log from SDK
// @route   POST /api/v1/applications/:name/logs
// @access  Private (API Key)
const ingestLog = async (req, res, next) => {
  try {
    const { level, message } = req.body;
    const { name } = req.params;
    const normalizedLevel = level || "INFO";
    const normalizedMessage = message?.trim();

    // Find the application belonging to this developer (developer injected by apiKeyAuth)
    const application = await Application.findOne({
      name,
      developer: req.developer._id,
    });

    if (!application) {
      res.status(404);
      throw new Error("Application not found or unauthorized");
    }

    if (!normalizedMessage) {
      res.status(400);
      throw new Error("Log message is required");
    }

    const existingLog = await Log.findOne({
      application: application._id,
      level: normalizedLevel,
      message: normalizedMessage,
    });

    if (existingLog) {
      existingLog.count += 1;
      const updatedLog = await existingLog.save();
      return res.status(200).json(updatedLog);
    }

    const newLog = await Log.create({
      application: application._id,
      level: normalizedLevel,
      message: normalizedMessage,
    });

    res.status(201).json(newLog);
  } catch (error) {
    next(error);
  }
};

// @desc    Get logs for an application
// @route   GET /api/v1/applications/:name/logs
// @access  Private (JWT)
const getLogs = async (req, res, next) => {
  try {
    const { name } = req.params;
    const { page = 1, limit = 50, sort = "desc", level, search } = req.query;

    const application = await Application.findOne({
      name,
      developer: req.developer._id, // req.developer from JWT protect middleware
    });

    if (!application) {
      res.status(404);
      throw new Error("Application not found");
    }

    const query = { application: application._id };

    if (level) {
      query.level = level;
    }

    if (search) {
      query.message = { $regex: search, $options: "i" };
    }

    const sortOption = sort === "asc" ? { createdAt: 1 } : { createdAt: -1 };

    const logs = await Log.find(query)
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const totalLogs = await Log.countDocuments(query);

    res.json({
      logs,
      page: Number(page),
      totalPages: Math.ceil(totalLogs / limit),
      totalLogs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Clear all logs for an application
// @route   DELETE /api/v1/applications/:name/logs
// @access  Private (JWT)
const clearLogs = async (req, res, next) => {
  try {
    const { name } = req.params;

    const application = await Application.findOne({
      name,
      developer: req.developer._id,
    });

    if (!application) {
      res.status(404);
      throw new Error("Application not found");
    }

    await Log.deleteMany({ application: application._id });

    res
      .status(200)
      .json({ success: true, message: "Logs cleared successfully" });
  } catch (error) {
    next(error);
  }
};

// @desc    Edit a log
// @route   PUT /api/v1/applications/:name/logs/:logId
// @access  Private (JWT)
const editLog = async (req, res, next) => {
  try {
    const { name, logId } = req.params;
    const { level, message } = req.body;

    const application = await Application.findOne({
      name,
      developer: req.developer._id,
    });

    if (!application) {
      res.status(404);
      throw new Error("Application not found");
    }

    const log = await Log.findOne({ _id: logId, application: application._id });

    if (!log) {
      res.status(404);
      throw new Error("Log not found");
    }

    log.level = level || log.level;
    log.message = message || log.message;

    const updatedLog = await log.save();

    res.status(200).json(updatedLog);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a single log
// @route   DELETE /api/v1/applications/:name/logs/:logId
// @access  Private (JWT)
const deleteLog = async (req, res, next) => {
  try {
    const { name, logId } = req.params;

    const application = await Application.findOne({
      name,
      developer: req.developer._id,
    });

    if (!application) {
      res.status(404);
      throw new Error("Application not found");
    }

    const log = await Log.findOneAndDelete({
      _id: logId,
      application: application._id,
    });

    if (!log) {
      res.status(404);
      throw new Error("Log not found");
    }

    res
      .status(200)
      .json({ success: true, message: "Log deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  ingestLog,
  getLogs,
  clearLogs,
  editLog,
  deleteLog,
};
