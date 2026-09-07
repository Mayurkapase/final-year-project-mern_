// utils/generateQuizCode.js
const crypto = require("crypto");

function generateQuizCode() {
  return crypto.randomBytes(3).toString("hex").toUpperCase(); // 6-character code
}

module.exports = generateQuizCode;
