const express = require("express");
const router = express.Router();
const { saveListing, unsaveListing, getSavedListings } = require("../controllers/savedController");
const { protect } = require("../middleware/auth");
const { validate, mongoIdListingParam } = require("../middleware/validate");

// All saved listing routes require authentication
router.use(protect);

router.get("/", getSavedListings);
router.post("/:listingId", mongoIdListingParam, validate, saveListing);
router.delete("/:listingId", mongoIdListingParam, validate, unsaveListing);

module.exports = router;
