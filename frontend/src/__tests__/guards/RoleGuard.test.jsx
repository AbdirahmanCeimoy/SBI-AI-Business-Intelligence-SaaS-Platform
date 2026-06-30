import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, it, expect, beforeEach } from 'vitest';
import RoleGuard from '@/guards/RoleGuard';
import { useAuthStore } from '@/store/auth.store';

const setRole = (role) => useAuthStore.setState({ user: { role }, token: 'tok' });

function Wrapper({ page, role }) {
  setRole(role);
  return (
    <MemoryRouter initialEntries={['/protected']}>
      <Routes>
        <Route path="/dashboard" element={<div>Dashboard</div>} />
        <Route
          path="/protected"
          element={
            <RoleGuard page={page}>
              <div>Protected Content</div>
            </RoleGuard>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('RoleGuard', () => {
  it('allows owner to access settings', () => {
    render(<Wrapper page="settings" role="company_owner" />);
    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('blocks sales_officer from settings', () => {
    render(<Wrapper page="settings" role="sales_officer" />);
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('allows inventory_officer to access inventory', () => {
    render(<Wrapper page="inventory" role="inventory_officer" />);
    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('blocks inventory_officer from reports', () => {
    render(<Wrapper page="reports" role="inventory_officer" />);
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });
});
