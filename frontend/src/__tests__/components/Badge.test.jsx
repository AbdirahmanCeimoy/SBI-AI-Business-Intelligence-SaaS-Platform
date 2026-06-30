import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { StatusBadge, RoleBadge } from '@/components/ui/Badge';

describe('StatusBadge', () => {
  it('renders paid status', () => {
    render(<StatusBadge status="paid" />);
    expect(screen.getByText('paid')).toBeInTheDocument();
  });

  it('renders pending status', () => {
    render(<StatusBadge status="pending" />);
    expect(screen.getByText('pending')).toBeInTheDocument();
  });
});

describe('RoleBadge', () => {
  it('renders Owner label for company_owner', () => {
    render(<RoleBadge role="company_owner" />);
    expect(screen.getByText('Owner')).toBeInTheDocument();
  });

  it('renders Sales Officer label', () => {
    render(<RoleBadge role="sales_officer" />);
    expect(screen.getByText('Sales Officer')).toBeInTheDocument();
  });
});
