const Inquiry = require("../models/Inquiry");
const Listing = require("../models/Listing");

// POST /api/inquiries - Send an inquiry
exports.createInquiry = async function(req, res, next) {
  try {
    var listing = await Listing.findById(req.body.listingId);
    if (!listing) {
      return res.status(404).json({ success: false, error: "Listing not found" });
    }

    if (listing.seller.toString() === req.user.id) {
      return res.status(400).json({ success: false, error: "You cannot send an inquiry on your own listing" });
    }

    var inquiry = await Inquiry.create({
      message: req.body.message,
      listing: listing._id,
      buyer: req.user.id,
      seller: listing.seller
    });

    var populated = await Inquiry.findById(inquiry._id)
      .populate("buyer", "name email")
      .populate("seller", "name email")
      .populate("listing", "title price");

    res.status(201).json({
      success: true,
      message: "Inquiry sent successfully",
      data: populated
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/inquiries/received - Get inquiries received (for sellers)
exports.getReceivedInquiries = async function(req, res, next) {
  try {
    var inquiries = await Inquiry.find({ seller: req.user.id })
      .populate("buyer", "name email")
      .populate("listing", "title price")
      .sort("-createdAt");

    res.status(200).json({
      success: true,
      count: inquiries.length,
      data: inquiries
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/inquiries/sent - Get inquiries sent (for buyers)
exports.getSentInquiries = async function(req, res, next) {
  try {
    var inquiries = await Inquiry.find({ buyer: req.user.id })
      .populate("seller", "name email")
      .populate("listing", "title price")
      .sort("-createdAt");

    res.status(200).json({
      success: true,
      count: inquiries.length,
      data: inquiries
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/inquiries/:id - Get single inquiry
exports.getInquiry = async function(req, res, next) {
  try {
    var inquiry = await Inquiry.findById(req.params.id)
      .populate("buyer", "name email")
      .populate("seller", "name email")
      .populate("listing", "title price");

    if (!inquiry) {
      return res.status(404).json({ success: false, error: "Inquiry not found" });
    }

    if (inquiry.buyer._id.toString() !== req.user.id && inquiry.seller._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, error: "Not authorized to view this inquiry" });
    }

    res.status(200).json({ success: true, data: inquiry });
  } catch (err) {
    next(err);
  }
};

// PUT /api/inquiries/:id/reply - Reply to an inquiry
exports.replyToInquiry = async function(req, res, next) {
  try {
    var inquiry = await Inquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({ success: false, error: "Inquiry not found" });
    }

    if (inquiry.seller.toString() !== req.user.id) {
      return res.status(403).json({ success: false, error: "Only the seller can reply to this inquiry" });
    }

    inquiry.reply = { message: req.body.message, repliedAt: new Date() };
    inquiry.isRead = true;
    await inquiry.save();

    var populated = await Inquiry.findById(inquiry._id)
      .populate("buyer", "name email")
      .populate("seller", "name email")
      .populate("listing", "title price");

    res.status(200).json({
      success: true,
      message: "Reply sent successfully",
      data: populated
    });
  } catch (err) {
    next(err);
  }
};
