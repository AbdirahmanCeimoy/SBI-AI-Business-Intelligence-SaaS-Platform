const asyncHandler = require('express-async-handler');
const Company = require('../models/Company.model');

const getMyCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.user.company_id).populate('owner_id', 'name email');
  if (!company) { res.status(404); throw new Error('Company not found'); }
  res.json(company);
});

const updateCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.user.company_id);
  if (!company) { res.status(404); throw new Error('Company not found'); }
  const { name, email, phone, address, logo } = req.body;
  if (name)    company.name    = name;
  if (email)   company.email   = email;
  if (phone)   company.phone   = phone;
  if (address) company.address = address;
  if (logo)    company.logo    = logo;
  const updated = await company.save();
  res.json(updated);
});

// Super Admin only
const getAllCompanies = asyncHandler(async (req, res) => {
  const companies = await Company.find().populate('owner_id', 'name email').sort({ createdAt: -1 });
  res.json(companies);
});

module.exports = { getMyCompany, updateCompany, getAllCompanies };
