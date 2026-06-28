var errorHandler = function(err, req, res, next) {
  console.error(err.stack);

  // Mongoose validation error
  if (err.name === "ValidationError") {
    var messages = Object.values(err.errors).map(function(e) { return e.message; });
    return res.status(400).json({
      success: false,
      error: "Validation failed",
      details: messages
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    var field = Object.keys(err.keyPattern)[0];
    return res.status(409).json({
      success: false,
      error: "Duplicate value. A record with this " + field + " already exists."
    });
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      error: "Invalid ID format"
    });
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      error: "Invalid token"
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      error: "Token has expired"
    });
  }

  // Default server error
  res.status(err.statusCode || 500).json({
    success: false,
    error: err.message || "Internal server error"
  });
};

module.exports = errorHandler;
