const express = require("express");
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const inquiryController = require("../controllers/inquiryController");

var router = express.Router();

router.post("/", protect, [
  body("listingId").notEmpty().withMessage("Listing ID is required").isMongoId().withMessage("Invalid listing ID"),
  body("message").trim().notEmpty().withMessage("Message is required").isLength({ max: 500 }).withMessage("Message cannot exceed 500 characters"),
  validate
], inquiryController.createInquiry);

router.get("/received", protect, inquiryController.getReceivedInquiries);
router.get("/sent", protect, inquiryController.getSentInquiries);
router.get("/:id", protect, inquiryController.getInquiry);

router.put("/:id/reply", protect, [
  body("message").trim().notEmpty().withMessage("Reply message is required").isLength({ max: 500 }).withMessage("Reply cannot exceed 500 characters"),
  validate
], inquiryController.replyToInquiry);

module.exports = router;
