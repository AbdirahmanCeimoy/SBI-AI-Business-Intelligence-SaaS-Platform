import { describe, it, expect } from 'vitest';
import { canAccess, ROLES } from '@/utils/roles';

describe('canAccess', () => {
  it('owner accesses all pages', () => {
    const pages = ['dashboard','sales','inventory','customers','reports','ai','team','settings'];
    pages.forEach((p) => expect(canAccess(ROLES.COMPANY_OWNER, p)).toBe(true));
  });

  it('sales_officer cannot access inventory', () => {
    expect(canAccess(ROLES.SALES_OFFICER, 'inventory')).toBe(false);
  });

  it('sales_officer can access sales', () => {
    expect(canAccess(ROLES.SALES_OFFICER, 'sales')).toBe(true);
  });

  it('accountant can only access dashboard, reports, ai', () => {
    expect(canAccess(ROLES.ACCOUNTANT, 'reports')).toBe(true);
    expect(canAccess(ROLES.ACCOUNTANT, 'sales')).toBe(false);
    expect(canAccess(ROLES.ACCOUNTANT, 'inventory')).toBe(false);
  });

  it('inventory_officer cannot access customers', () => {
    expect(canAccess(ROLES.INVENTORY_OFFICER, 'customers')).toBe(false);
  });

  it('returns false for unknown role', () => {
    expect(canAccess('unknown_role', 'dashboard')).toBe(false);
  });
});
