const mongoose = require("mongoose");

const logSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },
    level: {
      type: String,
      enum: ["INFO", "WARN", "ERROR"],
      default: "INFO",
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    count: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true, // Includes createdAt and updatedAt
  }
);

// We could add an index to quickly find logs by application or message (for the duplicate count logic)
logSchema.index({ application: 1, message: 1, level: 1 });

const Log = mongoose.model("Log", logSchema);
module.exports = Log;
