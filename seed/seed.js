const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("../models/User");
const Listing = require("../models/Listing");

dotenv.config();

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");

  // Clear existing data
  await User.deleteMany({});
  await Listing.deleteMany({});

  // Create users
  var student = await User.create({
    name: "Alex Turner",
    email: "alex.t@dal.ca",
    password: "Test1234!",
    role: "student"
  });

  var seller = await User.create({
    name: "Ryan Mitchell",
    email: "ryan.m@dal.ca",
    password: "Test1234!",
    role: "student"
  });

  var admin = await User.create({
    name: "Admin User",
    email: "admin@campuscart.ca",
    password: "Admin1234!",
    role: "admin"
  });

  // Create listings
  var listings = await Listing.insertMany([
    { title: "Data Structures Textbook, 6th Edition", description: "Textbook for CSCI 2110. In excellent condition with no highlighting or writing. All pages intact.", price: 25, category: "Textbooks", condition: "Like New", seller: seller._id },
    { title: "Dell 24\" Monitor", description: "Dell P2419H monitor. Used for two semesters. No dead pixels, comes with HDMI cable.", price: 120, category: "Electronics", condition: "Good", seller: seller._id },
    { title: "IKEA BEKANT Desk", description: "White IKEA BEKANT desk. Perfect for student workspace. Minor scratch on surface.", price: 60, category: "Furniture", condition: "Used", seller: seller._id },
    { title: "Logitech Wireless Mouse", description: "Logitech M720 Triathlon mouse. Works on multiple devices. Battery lasts 2 years.", price: 15, category: "Electronics", condition: "Like New", seller: student._id },
    { title: "Calculus: Early Transcendentals", description: "James Stewart Calculus textbook. Some highlighting in chapters 1-5.", price: 18, category: "Textbooks", condition: "Good", seller: student._id }
  ]);

  console.log("Seed data created:");
  console.log("  Users: " + 3);
  console.log("  Listings: " + listings.length);
  console.log("\nTest credentials:");
  console.log("  Student: alex.t@dal.ca / Test1234!");
  console.log("  Seller: ryan.m@dal.ca / Test1234!");
  console.log("  Admin: admin@campuscart.ca / Admin1234!");

  await mongoose.disconnect();
  console.log("\nDone!");
}

seed().catch(function(err) {
  console.error(err);
  process.exit(1);
});
