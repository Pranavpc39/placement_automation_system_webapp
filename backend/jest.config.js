// Run with `npm test`. Tests start the API on their own database
// (MONGO_URI with "_test" added to its name, or MONGO_URI_TEST)
export default {
  testEnvironment: "node",
  testMatch: ["**/__tests__/**/*.test.js"],
  // The tests share one database, so they run one file at a time
  maxWorkers: 1,
  testTimeout: 20000,
  coverageReporters: ["text-summary", "lcov"],
  coverageDirectory: "coverage",
  collectCoverageFrom: ["app.js", "controllers/**/*.js", "middleware/**/*.js", "models/**/*.js", "routes/**/*.js", "utils/**/*.js"],
};
