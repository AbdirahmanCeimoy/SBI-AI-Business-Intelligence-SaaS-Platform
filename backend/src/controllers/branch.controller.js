const asyncHandler = require('express-async-handler');
const Branch = require('../models/Branch.model');

const getBranches = asyncHandler(async (req, res) => {
  const branches = await Branch.find({ company_id: req.user.company_id })
    .populate('manager_id', 'name email');
  res.json(branches);
});

const createBranch = asyncHandler(async (req, res) => {
  const branch = await Branch.create({ ...req.body, company_id: req.user.company_id });
  res.status(201).json(branch);
});

const updateBranch = asyncHandler(async (req, res) => {
  const branch = await Branch.findOneAndUpdate(
    { _id: req.params.id, company_id: req.user.company_id },
    req.body, { new: true }
  );
  if (!branch) { res.status(404); throw new Error('Branch not found'); }
  res.json(branch);
});

const deleteBranch = asyncHandler(async (req, res) => {
  const branch = await Branch.findOneAndDelete({ _id: req.params.id, company_id: req.user.company_id });
  if (!branch) { res.status(404); throw new Error('Branch not found'); }
  res.json({ message: 'Branch removed' });
});

module.exports = { getBranches, createBranch, updateBranch, deleteBranch };
