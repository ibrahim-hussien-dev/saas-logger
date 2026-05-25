const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Application name is required"],
      trim: true,
      match: [/^\S+$/, "Application name cannot contain whitespace"],
      unique: true, // Unique across all developers, or we can scope it per developer
    },
    developer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Developer",
      required: true,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

// We can ensure a developer cannot have two apps with the same name if we didn't want global uniqueness, 
// but the prompt specifies "Unique application name validation" so global uniqueness is acceptable, 
// or at least per developer uniqueness. Let's stick with global uniqueness to simplify the name-based log ingest routing.

const Application = mongoose.model("Application", applicationSchema);
module.exports = Application;
