const SavedListing = require("../models/SavedListing");
const Listing = require("../models/Listing");

// @desc    Save a listing to favorites
// @route   POST /api/saved/:listingId
// @access  Private
const saveListing = async (req, res) => {
  try {
    const { listingId } = req.params;

    // Verify listing exists
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({
        success: false,
        error: "Listing not found."
      });
    }

    // Prevent saving own listing
    if (listing.seller.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        error: "You cannot save your own listing."
      });
    }

    // Check if already saved
    const existing = await SavedListing.findOne({ user: req.user.id, listing: listingId });
    if (existing) {
      return res.status(409).json({
        success: false,
        error: "This listing is already in your saved items."
      });
    }

    const saved = await SavedListing.create({
      user: req.user.id,
      listing: listingId
    });

    await saved.populate("listing", "title price category condition");

    res.status(201).json({
      success: true,
      message: "Listing saved to favorites.",
      data: saved
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        error: "This listing is already in your saved items."
      });
    }
    res.status(500).json({
      success: false,
      error: "Server error saving listing."
    });
  }
};

// @desc    Remove a listing from favorites
// @route   DELETE /api/saved/:listingId
// @access  Private
const unsaveListing = async (req, res) => {
  try {
    const { listingId } = req.params;

    const saved = await SavedListing.findOneAndDelete({
      user: req.user.id,
      listing: listingId
    });

    if (!saved) {
      return res.status(404).json({
        success: false,
        error: "This listing is not in your saved items."
      });
    }

    res.status(200).json({
      success: true,
      message: "Listing removed from favorites.",
      data: {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Server error removing saved listing."
    });
  }
};

// @desc    Get all saved listings for the logged-in user
// @route   GET /api/saved
// @access  Private
const getSavedListings = async (req, res) => {
  try {
    const savedListings = await SavedListing.find({ user: req.user.id })
      .populate({
        path: "listing",
        select: "title description price category condition images seller status createdAt",
        populate: { path: "seller", select: "name email" }
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: savedListings.length,
      data: savedListings
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Server error retrieving saved listings."
    });
  }
};

module.exports = { saveListing, unsaveListing, getSavedListings };
