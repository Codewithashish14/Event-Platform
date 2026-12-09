/** @type {import('jest').Config} */
const config = {
  clearMocks: true,
  testEnvironment: "jsdom",
  setupFiles: ["<rootDir>/src/setupTests.js"],
};

module.exports = config;
