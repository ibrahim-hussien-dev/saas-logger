const Application = require("../models/Application");
const Log = require("../models/Log");

// @desc    Get dashboard stats
// @route   GET /api/v1/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res, next) => {
  try {
    const applications = await Application.find({
      developer: req.developer._id,
    });
    const appIds = applications.map((app) => app._id);

    // Total apps
    const totalApps = applications.length;

    // Get logs for these apps
    const logs = await Log.find({ application: { $in: appIds } });

    // Total logs
    let totalLogs = 0;

    let infoCount = 0;
    let warnCount = 0;
    let errorCount = 0;

    // Last 7 days timeline
    const timelineDataMap = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Initialize last 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
      // Use date string as key to avoid duplicates on same day of week, but for simplicity:
      timelineDataMap[dayName] = 0;
    }

    logs.forEach((log) => {
      const logCount = log.count || 1;
      totalLogs += logCount;

      if (log.level === "INFO") infoCount += logCount;
      if (log.level === "WARN") warnCount += logCount;
      if (log.level === "ERROR") errorCount += logCount;

      // Timeline aggregation
      const logDate = new Date(log.createdAt);
      const dayName = logDate.toLocaleDateString("en-US", { weekday: "short" });
      if (timelineDataMap[dayName] !== undefined) {
        timelineDataMap[dayName] += logCount;
      }
    });

    const timelineData = Object.keys(timelineDataMap).map((key) => ({
      name: key,
      logs: timelineDataMap[key],
    }));

    res.status(200).json({
      totalApps,
      totalLogs,
      infoCount,
      warnCount,
      errorCount,
      timelineData,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
