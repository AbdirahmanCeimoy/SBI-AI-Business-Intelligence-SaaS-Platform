const asyncHandler = require('express-async-handler');
const User = require('../models/User.model');

// GET /api/users  — list team members of company
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ company_id: req.user.company_id })
    .populate('branch_id', 'name').sort({ createdAt: -1 });
  res.json(users);
});

// POST /api/users  — invite/create a team member
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, branch_id } = req.body;
  if (await User.findOne({ email })) {
    res.status(400); throw new Error('Email already taken');
  }
  const user = await User.create({
    name, email, password, role,
    company_id: req.user.company_id,
    branch_id: branch_id || null,
  });
  res.status(201).json(user);
});

// GET /api/users/:id
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, company_id: req.user.company_id })
    .populate('branch_id', 'name');
  if (!user) { res.status(404); throw new Error('User not found'); }
  res.json(user);
});

// PUT /api/users/:id
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, company_id: req.user.company_id });
  if (!user) { res.status(404); throw new Error('User not found'); }
  const { name, role, branch_id, isActive } = req.body;
  if (name      !== undefined) user.name      = name;
  if (role      !== undefined) user.role      = role;
  if (branch_id !== undefined) user.branch_id = branch_id;
  if (isActive  !== undefined) user.isActive  = isActive;
  const updated = await user.save();
  res.json(updated);
});

// DELETE /api/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findOneAndDelete({ _id: req.params.id, company_id: req.user.company_id });
  if (!user) { res.status(404); throw new Error('User not found'); }
  res.json({ message: 'User removed' });
});

module.exports = { getUsers, createUser, getUserById, updateUser, deleteUser };
