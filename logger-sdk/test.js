const logger = require("./src");

async function main() {
  const apiKey = process.env.LOGGER_API_KEY;
  const appName = process.env.LOGGER_APP_NAME;
  const baseURL = process.env.LOGGER_BASE_URL;

  if (!apiKey || !appName) {
    throw new Error(
      "LOGGER_API_KEY and LOGGER_APP_NAME are required to run this smoke test",
    );
  }

  logger.init({
    apiKey,
    appName,
    ...(baseURL ? { baseURL } : {}),
  });

  const response = await logger.info("SDK smoke test log");
  console.log("Log sent successfully:", response);
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = main;
