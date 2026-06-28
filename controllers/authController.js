const User = require("../models/User");
const crypto = require("crypto");

// POST /api/auth/register
exports.register = async function(req, res, next) {
  try {
    var { name, email, password } = req.body;

    var existingUser = await User.findOne({ email: email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: "A user with this email already exists"
      });
    }

    var user = await User.create({ name: name, email: email, password: password });
    var token = user.generateToken();

    res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
        token: token
      }
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
exports.login = async function(req, res, next) {
  try {
    var { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Please provide email and password"
      });
    }

    var user = await User.findOne({ email: email }).select("+password");
    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Invalid credentials"
      });
    }

    var isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: "Invalid credentials"
      });
    }

    var token = user.generateToken();

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
        token: token
      }
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.getMe = async function(req, res, next) {
  try {
    var user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      data: { id: user._id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt }
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/password-reset
exports.requestPasswordReset = async function(req, res, next) {
  try {
    var user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "No user found with this email"
      });
    }

    var resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    user.resetPasswordExpire = Date.now() + 3600000; // 1 hour
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password reset token generated",
      data: { resetToken: resetToken }
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/auth/password-reset/:token
exports.resetPassword = async function(req, res, next) {
  try {
    var hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex");
    var user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        error: "Invalid or expired reset token"
      });
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password reset successful"
    });
  } catch (err) {
    next(err);
  }
};
