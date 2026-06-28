const express = require("express");
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const savedController = require("../controllers/savedListingController");

var router = express.Router();

router.post("/", protect, [
  body("listingId").notEmpty().withMessage("Listing ID is required").isMongoId().withMessage("Invalid listing ID"),
  validate
], savedController.saveListing);

router.get("/", protect, savedController.getSavedListings);
router.get("/check/:listingId", protect, savedController.checkSaved);
router.delete("/:listingId", protect, savedController.removeSavedListing);

module.exports = router;
