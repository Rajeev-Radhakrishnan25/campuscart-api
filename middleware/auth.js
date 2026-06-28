const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Protect routes - require authentication
var protect = async function(req, res, next) {
  var token = null;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: "Not authorized. No token provided."
    });
  }

  try {
    var decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: "Not authorized. User not found."
      });
    }
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: "Not authorized. Invalid or expired token."
    });
  }
};

// Authorize by role
var authorize = function() {
  var roles = Array.prototype.slice.call(arguments);
  return function(req, res, next) {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: "Forbidden. You do not have permission to perform this action."
      });
    }
    next();
  };
};

module.exports = { protect: protect, authorize: authorize };
