const mongoose = require("mongoose");

var inquirySchema = new mongoose.Schema({
  message: {
    type: String,
    required: [true, "Message is required"],
    maxlength: [500, "Message cannot exceed 500 characters"]
  },
  listing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Listing",
    required: [true, "Listing ID is required"]
  },
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  reply: {
    message: { type: String, maxlength: 500 },
    repliedAt: Date
  },
  isRead: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

inquirySchema.index({ seller: 1, createdAt: -1 });
inquirySchema.index({ buyer: 1, createdAt: -1 });
inquirySchema.index({ listing: 1 });

module.exports = mongoose.model("Inquiry", inquirySchema);
