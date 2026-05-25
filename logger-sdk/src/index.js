const axios = require("axios");

class LoggerSDK {
  constructor() {
    this.apiKey = null;
    this.appName = null;
    this.baseURL = "http://localhost:5000/api/v1"; // This would be dynamic in a real package
    this.client = null;
    this.isInitialized = false;
  }

  init(config) {
    if (!config || !config.apiKey || !config.appName) {
      throw new Error("LoggerSDK: apiKey and appName are required");
    }

    this.apiKey = config.apiKey;
    this.appName = config.appName;
    if (config.baseURL) {
      this.baseURL = config.baseURL;
    }

    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        "x-api-key": this.apiKey,
        "Content-Type": "application/json",
      },
    });

    this.isInitialized = true;
    console.log(`[LoggerSDK] Initialized for application: ${this.appName}`);
  }

  async log(data) {
    if (!this.isInitialized) {
      throw new Error("LoggerSDK: You must call init() before logging");
    }

    const { level, message } = data;
    if (!message) {
      throw new Error("LoggerSDK: message is required");
    }

    try {
      const response = await this.client.post(`/applications/${this.appName}/logs`, {
        level: level || "INFO",
        message,
      });
      return response.data;
    } catch (error) {
      // We log to console so the host application doesn't crash, but developers can see what failed
      console.error("[LoggerSDK] Failed to send log:", error.response?.data?.message || error.message);
      
      // Basic retry mechanism could be implemented here
    }
  }

  async info(message) {
    return this.log({ level: "INFO", message });
  }

  async warn(message) {
    return this.log({ level: "WARN", message });
  }

  async error(message) {
    return this.log({ level: "ERROR", message });
  }
}

// Export a singleton instance
const logger = new LoggerSDK();
module.exports = logger;
