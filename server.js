const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const dotenv = require("dotenv");

dotenv.config();

const authRoutes = require("./routes/auth");
const listingRoutes = require("./routes/listings");
const inquiryRoutes = require("./routes/inquiries");
const savedListingRoutes = require("./routes/savedListings");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "10mb" }));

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
