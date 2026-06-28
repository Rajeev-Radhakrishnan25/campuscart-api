const Listing = require("../models/Listing");

// POST /api/listings - Create a new listing
exports.createListing = async function(req, res, next) {
  try {
    req.body.seller = req.user.id;
    var listing = await Listing.create(req.body);
    var populated = await Listing.findById(listing._id).populate("seller", "name email");

    res.status(201).json({
      success: true,
      message: "Listing created successfully",
      data: populated
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/listings - Get all listings with search, filter, sort, pagination
exports.getListings = async function(req, res, next) {
  try {
    var query = { status: "active" };

    // Category filter
    if (req.query.category) {
      query.category = req.query.category;
    }

    // Condition filter
    if (req.query.condition) {
      query.condition = req.query.condition;
    }

    // Price range filter
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
    }

    // Keyword search
    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }

    // Sort
    var sortBy = "-createdAt"; // default: newest first
    if (req.query.sort === "price_asc") sortBy = "price";
    else if (req.query.sort === "price_desc") sortBy = "-price";
    else if (req.query.sort === "oldest") sortBy = "createdAt";

    // Pagination
    var page = parseInt(req.query.page) || 1;
    var limit = parseInt(req.query.limit) || 12;
    var skip = (page - 1) * limit;

    var total = await Listing.countDocuments(query);
    var listings = await Listing.find(query)
      .populate("seller", "name email")
      .sort(sortBy)
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: listings.length,
      total: total,
      page: page,
      totalPages: Math.ceil(total / limit),
      data: listings
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/listings/:id - Get a single listing
exports.getListing = async function(req, res, next) {
  try {
    var listing = await Listing.findById(req.params.id).populate("seller", "name email createdAt");

    if (!listing) {
      return res.status(404).json({
        success: false,
        error: "Listing not found"
      });
    }

    res.status(200).json({
      success: true,
      data: listing
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/listings/:id - Update a listing
exports.updateListing = async function(req, res, next) {
  try {
    var listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        error: "Listing not found"
      });
    }

    // Only the seller or an admin can update
    if (listing.seller.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        error: "You are not authorized to update this listing"
      });
    }

    // Prevent changing the seller field
    delete req.body.seller;

    var updated = await Listing.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate("seller", "name email");

    res.status(200).json({
      success: true,
      message: "Listing updated successfully",
      data: updated
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/listings/:id - Delete a listing
exports.deleteListing = async function(req, res, next) {
  try {
    var listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        success: false,
        error: "Listing not found"
      });
    }

    // Only the seller or an admin can delete
    if (listing.seller.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        error: "You are not authorized to delete this listing"
      });
    }

    await Listing.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Listing deleted successfully"
    });
  } catch (err) {
    next(err);
  }
};
