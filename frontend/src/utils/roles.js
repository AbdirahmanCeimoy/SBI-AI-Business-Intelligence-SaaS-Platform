export const ROLES = Object.freeze({
  SUPER_ADMIN:       'super_admin',
  COMPANY_OWNER:     'company_owner',
  BRANCH_MANAGER:    'branch_manager',
  SALES_OFFICER:     'sales_officer',
  INVENTORY_OFFICER: 'inventory_officer',
  ACCOUNTANT:        'accountant',
});

/* Nav items each role can see */
export const NAV_ACCESS = {
  [ROLES.SUPER_ADMIN]:       ['dashboard','sales','inventory','customers','reports','ai','team','branches','settings'],
  [ROLES.COMPANY_OWNER]:     ['dashboard','sales','inventory','customers','reports','ai','team','branches','settings'],
  [ROLES.BRANCH_MANAGER]:    ['dashboard','sales','inventory','customers','reports','ai','team'],
  [ROLES.SALES_OFFICER]:     ['dashboard','sales','customers','ai'],
  [ROLES.INVENTORY_OFFICER]: ['dashboard','inventory','ai'],
  [ROLES.ACCOUNTANT]:        ['dashboard','reports','ai'],
};

export const canAccess = (role, page) =>
  (NAV_ACCESS[role] ?? []).includes(page);

export const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN]:       'Super Admin',
  [ROLES.COMPANY_OWNER]:     'Owner',
  [ROLES.BRANCH_MANAGER]:    'Manager',
  [ROLES.SALES_OFFICER]:     'Sales Officer',
  [ROLES.INVENTORY_OFFICER]: 'Inventory',
  [ROLES.ACCOUNTANT]:        'Accountant',
};

export const ROLE_COLORS = {
  [ROLES.SUPER_ADMIN]:       { bg: '#ede9fe', color: '#6E69DD' },
  [ROLES.COMPANY_OWNER]:     { bg: '#ede9fe', color: '#6E69DD' },
  [ROLES.BRANCH_MANAGER]:    { bg: '#dbeafe', color: '#2563eb' },
  [ROLES.SALES_OFFICER]:     { bg: '#dcfce7', color: '#16a34a' },
  [ROLES.INVENTORY_OFFICER]: { bg: '#ffedd5', color: '#ea580c' },
  [ROLES.ACCOUNTANT]:        { bg: '#f3e8ff', color: '#9333ea' },
};
