const { ROLES } = require('../constants/roles');

/**
 * Builds a MongoDB filter scoped to the requesting user's company/branch.
 * Super Admin and Company Owner can optionally see across branches.
 */
const buildFilter = (user, extra = {}) => {
  const filter = { company_id: user.company_id, ...extra };

  const branchScoped = [
    ROLES.BRANCH_MANAGER,
    ROLES.SALES_OFFICER,
    ROLES.INVENTORY_OFFICER,
    ROLES.ACCOUNTANT,
  ];

  if (branchScoped.includes(user.role) && user.branch_id) {
    filter.branch_id = user.branch_id;
  }

  return filter;
};

/**
 * Date range filter — appends $gte/$lte to a field.
 */
const dateRange = (from, to) => {
  if (!from && !to) return {};
  const range = {};
  if (from) range.$gte = new Date(from);
  if (to)   range.$lte = new Date(to);
  return { createdAt: range };
};

module.exports = { buildFilter, dateRange };
