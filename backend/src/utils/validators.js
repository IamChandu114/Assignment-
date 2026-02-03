const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const strongPasswordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function trimString(value) {
  return String(value || "").trim();
}

function isValidEmail(email) {
  return emailRegex.test(String(email || ""));
}

function isStrongPassword(password) {
  return strongPasswordRegex.test(String(password || ""));
}

module.exports = {
  normalizeEmail,
  trimString,
  isValidEmail,
  isStrongPassword,
};
