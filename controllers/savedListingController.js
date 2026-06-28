const SavedListing = require("../models/SavedListing");
const Listing = require("../models/Listing");

// POST /api/saved-listings - Save a listing
exports.saveListing = async function(req, res, next) {
  try {
    var listing = await Listing.findById(req.body.listingId);
    if (!listing) {
      return res.status(404).json({ success: false, error: "Listing not found" });
    }

    var existing = await SavedListing.findOne({ user: req.user.id, listing: req.body.listingId });
    if (existing) {
      return res.status(409).json({ success: false, error: "Listing is already saved" });
    }

    var saved = await SavedListing.create({ user: req.user.id, listing: req.body.listingId });

    res.status(201).json({
      success: true,
      message: "Listing saved to favorites",
      data: saved
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/saved-listings - Get all saved listings
exports.getSavedListings = async function(req, res, next) {
  try {
    var savedListings = await SavedListing.find({ user: req.user.id })
      .populate({
        path: "listing",
        populate: { path: "seller", select: "name email" }
      })
      .sort("-createdAt");

    res.status(200).json({
      success: true,
      count: savedListings.length,
      data: savedListings
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/saved-listings/:listingId - Remove from saved
exports.removeSavedListing = async function(req, res, next) {
  try {
    var saved = await SavedListing.findOneAndDelete({
      user: req.user.id,
      listing: req.params.listingId
    });

    if (!saved) {
      return res.status(404).json({ success: false, error: "Saved listing not found" });
    }

    res.status(200).json({
      success: true,
      message: "Listing removed from favorites"
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/saved-listings/check/:listingId - Check if saved
exports.checkSaved = async function(req, res, next) {
  try {
    var saved = await SavedListing.findOne({
      user: req.user.id,
      listing: req.params.listingId
    });

    res.status(200).json({
      success: true,
      data: { isSaved: !!saved }
    });
  } catch (err) {
    next(err);
  }
};
