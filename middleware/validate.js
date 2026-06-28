const { validationResult } = require("express-validator");

var validate = function(req, res, next) {
  var errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: "Validation failed",
      details: errors.array().map(function(e) { return { field: e.path, message: e.msg }; })
    });
  }
  next();
};

module.exports = validate;
