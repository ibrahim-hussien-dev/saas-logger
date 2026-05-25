const express = require("express");
const router = express.Router();
const {
  getApplications,
  createApplication,
  getApplicationByName,
  deleteApplication,
} = require("../controllers/appController");
const { getLogs, ingestLog, clearLogs, editLog, deleteLog } = require("../controllers/logController");
const { protect } = require("../middlewares/authMiddleware");
const apiKeyAuth = require("../middlewares/apiKeyAuth");

router.route("/")
  .get(protect, getApplications)
  .post(protect, createApplication);

router.route("/:name")
  .get(protect, getApplicationByName)
  .delete(protect, deleteApplication);

router.route("/:name/logs")
  .get(protect, getLogs)
  .post(apiKeyAuth, ingestLog)
  .delete(protect, clearLogs);

router.route("/:name/logs/:logId")
  .put(protect, editLog)
  .delete(protect, deleteLog);

module.exports = router;
