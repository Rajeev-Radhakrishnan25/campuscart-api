const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const dotenv = require("dotenv");

dotenv.config();

const authRoutes = require("./routes/auth");
const listingRoutes = require("./routes/listings");
const inquiryRoutes = require("./routes/inquiries");
const savedListingRoutes = require("./routes/savedListings");
const errorHandler = require("./middleware/errorHandler");
// MONITORING: Prometheus metrics
const { register, metricsMiddleware } = require("./middleware/metrics");

const app = express();

// SECURITY FIX 1 (ZAP): Configure helmet with explicit CSP directives
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'none'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https://placehold.co"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      frameAncestors: ["'none'"],
      formAction: ["'self'"],
      baseUri: ["'self'"]
    }
  }
}));

// SECURITY FIX 2 (ZAP): Restrict CORS to specific origins
app.use(cors({
  origin: ["http://localhost:4173", "http://localhost:5173"],
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));

// OPTIMIZATION: Compress all HTTP responses
app.use(compression());
app.use(express.json({ limit: "10mb" }));

// MONITORING: Track metrics for all requests
app.use(metricsMiddleware);

// Prometheus metrics endpoint
app.get("/metrics", async function(req, res) {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/inquiries", inquiryRoutes);
app.use("/api/saved-listings", savedListingRoutes);

// Health check
app.get("/", function(req, res) {
  res.json({ message: "CampusCart API is running", version: "1.0.0" });
});

// Error handler
app.use(errorHandler);

// Connect to MongoDB and start server
var PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(function() {
    console.log("Connected to MongoDB");
    app.listen(PORT, function() {
      console.log("Server running on port " + PORT);
    });
  })
  .catch(function(err) {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });

module.exports = app;
