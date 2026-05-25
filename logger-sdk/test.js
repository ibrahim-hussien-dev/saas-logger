const logger = require('logger-sdk');

logger.init({
  apiKey: "006358718cda59d93cd2ef1824ede2c47262c6d8ec4e23d6d13a370a8cdd70a0",
  appName: "user-service"
});

logger.info("Test log from SDK!");