require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

const authRoutes = require("./routes/authRoutes");
const appRoutes = require("./routes/appRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

// Base route
app.get("/api/v1", (req, res) => {
  res.status(200).json({ message: "SaaS Logger API is running" });
});

// Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/applications", appRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);

// Centralized Error Handling
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});

module.exports = app;
