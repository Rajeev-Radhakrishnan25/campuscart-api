const mongoose = require("mongoose");

var listingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true,
    maxlength: [150, "Title cannot exceed 150 characters"]
  },
  description: {
    type: String,
    required: [true, "Description is required"],
    maxlength: [2000, "Description cannot exceed 2000 characters"]
  },
  price: {
    type: Number,
    required: [true, "Price is required"],
    min: [0, "Price cannot be negative"],
    max: [99999, "Price cannot exceed 99999"]
  },
  category: {
    type: String,
    required: [true, "Category is required"],
    enum: {
      values: ["Textbooks", "Electronics", "Furniture", "Clothing", "Kitchen", "Sports", "Other"],
      message: "{VALUE} is not a valid category"
    }
  },
  condition: {
    type: String,
    required: [true, "Condition is required"],
    enum: {
      values: ["New", "Like New", "Good", "Used", "Fair"],
      message: "{VALUE} is not a valid condition"
    }
  },
  images: {
    type: [String],
    validate: {
      validator: function(v) { return v.length <= 4; },
      message: "Cannot upload more than 4 images"
    }
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  status: {
    type: String,
    enum: ["active", "sold", "flagged", "removed"],
    default: "active"
  }
}, { timestamps: true });

// Index for search and filtering
listingSchema.index({ title: "text", description: "text" });
listingSchema.index({ category: 1, condition: 1, price: 1 });
listingSchema.index({ seller: 1 });
// OPTIMIZATION: Compound index for the default query pattern
listingSchema.index({ status: 1, createdAt: -1 });
// OPTIMIZATION: Compound index for filtered + sorted queries
listingSchema.index({ status: 1, category: 1, createdAt: -1 });

module.exports = mongoose.model("Listing", listingSchema);
