const Application = require("../models/Application");

// @desc    Get all applications for a developer
// @route   GET /api/v1/applications
// @access  Private
const getApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ developer: req.developer._id }).sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new application
// @route   POST /api/v1/applications
// @access  Private
const createApplication = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name) {
      res.status(400);
      throw new Error("Application name is required");
    }

    if (/\s/.test(name)) {
      res.status(400);
      throw new Error("Application name cannot contain whitespace");
    }

    const applicationExists = await Application.findOne({ name });
    if (applicationExists) {
      res.status(400);
      throw new Error("Application name already in use");
    }

    const application = await Application.create({
      name,
      developer: req.developer._id,
    });

    res.status(201).json(application);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single application by name
// @route   GET /api/v1/applications/:name
// @access  Private
const getApplicationByName = async (req, res, next) => {
  try {
    const application = await Application.findOne({
      name: req.params.name,
      developer: req.developer._id,
    });

    if (application) {
      res.json(application);
    } else {
      res.status(404);
      throw new Error("Application not found");
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an application
// @route   DELETE /api/v1/applications/:name
// @access  Private
const deleteApplication = async (req, res, next) => {
  try {
    const application = await Application.findOne({
      name: req.params.name,
      developer: req.developer._id,
    });

    if (application) {
      await Application.deleteOne({ _id: application._id });
      // We should also delete all logs associated with this application
      // This can be done via a pre-remove hook in the Application model or here directly
      const Log = require("../models/Log");
      await Log.deleteMany({ application: application._id });

      res.json({ message: "Application and associated logs removed" });
    } else {
      res.status(404);
      throw new Error("Application not found");
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getApplications,
  createApplication,
  getApplicationByName,
  deleteApplication,
};
