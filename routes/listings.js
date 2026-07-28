const express = require("express");
const { body, query } = require("express-validator");
const validate = require("../middleware/validate");
const { protect, authorize } = require("../middleware/auth");
const listingController = require("../controllers/listingController");
// OPTIMIZATION: In-memory caching to reduce MongoDB round-trips
const { cacheMiddleware, invalidateCache } = require("../middleware/cache");

var router = express.Router();

router.post("/", protect, [
  body("title").trim().notEmpty().withMessage("Title is required").isLength({ max: 150 }).withMessage("Title cannot exceed 150 characters"),
  body("description").trim().notEmpty().withMessage("Description is required").isLength({ max: 2000 }).withMessage("Description cannot exceed 2000 characters"),
  body("price").isFloat({ min: 0, max: 99999 }).withMessage("Price must be between 0 and 99999"),
  body("category").isIn(["Textbooks", "Electronics", "Furniture", "Clothing", "Kitchen", "Sports", "Other"]).withMessage("Invalid category"),
  body("condition").isIn(["New", "Like New", "Good", "Used", "Fair"]).withMessage("Invalid condition"),
  validate
], function(req, res, next) {
  invalidateCache("/api/listings");
  next();
}, listingController.createListing);

// OPTIMIZATION: Cache GET /api/listings for 60 seconds
router.get("/", cacheMiddleware(60), listingController.getListings);

// OPTIMIZATION: Cache GET /api/listings/:id for 60 seconds
router.get("/:id", cacheMiddleware(60), listingController.getListing);

router.put("/:id", protect, [
  body("title").optional().trim().isLength({ max: 150 }).withMessage("Title cannot exceed 150 characters"),
  body("price").optional().isFloat({ min: 0, max: 99999 }).withMessage("Price must be between 0 and 99999"),
  body("category").optional().isIn(["Textbooks", "Electronics", "Furniture", "Clothing", "Kitchen", "Sports", "Other"]).withMessage("Invalid category"),
  body("condition").optional().isIn(["New", "Like New", "Good", "Used", "Fair"]).withMessage("Invalid condition"),
  validate
], function(req, res, next) {
  invalidateCache("/api/listings");
  next();
}, listingController.updateListing);

router.delete("/:id", protect, function(req, res, next) {
  invalidateCache("/api/listings");
  next();
}, listingController.deleteListing);

module.exports = router;
