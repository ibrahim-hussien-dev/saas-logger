const app = require("./src/app");
const connectDB = require("./src/config/db");
const PORT = process.env.PORT || 5000;

// Connect to database
connectDB();

// Vercel serverless functions usually don't need app.listen to be explicitly called if exported properly,
// but for local development, we need to listen on a port.
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

// Export for Vercel
module.exports = app;
