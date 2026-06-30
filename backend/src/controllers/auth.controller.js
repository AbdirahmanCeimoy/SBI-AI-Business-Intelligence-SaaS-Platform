const asyncHandler = require('express-async-handler');
const crypto        = require('crypto');
const User          = require('../models/User.model');
const Company       = require('../models/Company.model');
const generateToken = require('../utils/generateToken');
const sendEmail      = require('../utils/sendEmail');

// POST /api/auth/register  — Company Owner self-registration
const register = asyncHandler(async (req, res) => {
  const { name, email, password, companyName, companyEmail } = req.body;

  if (await User.findOne({ email })) {
    res.status(400); throw new Error('Email already registered');
  }

  const company = await Company.create({
    name: companyName || `${name}'s Company`,
    email: companyEmail || email,
    owner_id: new (require('mongoose').Types.ObjectId)(),
  });

  const user = await User.create({
    name,
    email,
    password,
    role: 'company_owner',
    company_id: company._id,
  });

  // Set owner on company now that user exists
  company.owner_id = user._id;
  await company.save();

  res.status(201).json({
    _id:        user._id,
    name:       user.name,
    email:      user.email,
    role:       user.role,
    company_id: user.company_id,
    token:      generateToken(user._id),
  });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).populate('company_id', 'name logo subscription');

  if (!user || !(await user.comparePassword(password))) {
    res.status(401); throw new Error('Invalid email or password');
  }
  if (!user.isActive) {
    res.status(403); throw new Error('Account is deactivated');
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  res.json({
    _id:        user._id,
    name:       user.name,
    email:      user.email,
    role:       user.role,
    avatar:     user.avatar,
    company_id: user.company_id,
    branch_id:  user.branch_id,
    token:      generateToken(user._id),
  });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('company_id', 'name logo subscription')
    .populate('branch_id', 'name address');
  res.json(user);
});

// PUT /api/auth/profile
const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { name, avatar } = req.body;
  if (name)   user.name   = name;
  if (avatar) user.avatar = avatar;
  const updated = await user.save();
  res.json({ _id: updated._id, name: updated.name, avatar: updated.avatar });
});

// PUT /api/auth/change-password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id);

  if (!(await user.comparePassword(currentPassword))) {
    res.status(400); throw new Error('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password changed successfully' });
});

// POST /api/auth/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  // Always respond the same way, whether or not the email exists (avoid account enumeration)
  if (!user) {
    return res.json({ message: 'If that email is registered, a reset link has been sent.' });
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken   = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.resetPasswordExpires = Date.now() + 30 * 60 * 1000; // 30 minutes
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${rawToken}`;

  try {
    await sendEmail({
      to: user.email,
      subject: 'SBI Platform — Password Reset',
      html: `
        <p>Hello ${user.name},</p>
        <p>You requested a password reset. Click the link below — it expires in 30 minutes:</p>
        <p><a href="${resetUrl}">${resetUrl}</a></p>
        <p>If you didn't request this, you can safely ignore this email.</p>
      `,
    });
  } catch (err) {
    user.resetPasswordToken   = undefined;
    user.resetPasswordExpires = undefined;
    await user.save({ validateBeforeSave: false });
    res.status(500);
    throw new Error('Email could not be sent. Try again later.');
  }

  res.json({ message: 'If that email is registered, a reset link has been sent.' });
});

// PUT /api/auth/reset-password/:token
const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  }).select('+resetPasswordToken +resetPasswordExpires');

  if (!user) {
    res.status(400);
    throw new Error('Reset link is invalid or has expired');
  }

  user.password = req.body.password;
  user.resetPasswordToken   = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({ message: 'Password reset successfully — you can now sign in.' });
});

module.exports = {
  register, login, getMe, updateProfile, changePassword,
  forgotPassword, resetPassword,
};
