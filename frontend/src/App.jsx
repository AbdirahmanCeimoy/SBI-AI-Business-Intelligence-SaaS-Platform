import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AuthGuard from '@/guards/AuthGuard';
import RoleGuard from '@/guards/RoleGuard';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { PageSpinner } from '@/components/ui/Spinner';

/* ── Lazy pages (code splitting per route) ──────────────────────── */
const LandingPage    = lazy(() => import('@/pages/landing/LandingPage'));
const LoginPage      = lazy(() => import('@/pages/auth/LoginPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const ResetPasswordPage  = lazy(() => import('@/pages/auth/ResetPasswordPage'));
const DashboardPage  = lazy(() => import('@/pages/dashboard/DashboardPage'));
const SalesPage      = lazy(() => import('@/pages/sales/SalesPage'));
const InventoryPage  = lazy(() => import('@/pages/inventory/InventoryPage'));
const CustomersPage  = lazy(() => import('@/pages/customers/CustomersPage'));
const ReportsPage    = lazy(() => import('@/pages/reports/ReportsPage'));
const AIAssistantPage= lazy(() => import('@/pages/ai/AIAssistantPage'));
const TeamPage       = lazy(() => import('@/pages/team/TeamPage'));
const BranchesPage   = lazy(() => import('@/pages/branches/BranchesPage'));
const SettingsPage   = lazy(() => import('@/pages/settings/SettingsPage'));

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { fontFamily: 'Inter, sans-serif', fontSize: 13 },
          success: { iconTheme: { primary: '#16a34a', secondary: '#fff' } },
        }}
      />
      <Suspense fallback={<PageSpinner />}>
        <Routes>
          {/* Public */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

          {/* Protected */}
          <Route element={<AuthGuard><DashboardLayout /></AuthGuard>}>
            <Route path="/dashboard" element={<DashboardPage />} />

            <Route path="/sales" element={
              <RoleGuard page="sales"><SalesPage /></RoleGuard>
            } />
            <Route path="/inventory" element={
              <RoleGuard page="inventory"><InventoryPage /></RoleGuard>
            } />
            <Route path="/customers" element={
              <RoleGuard page="customers"><CustomersPage /></RoleGuard>
            } />
            <Route path="/reports" element={
              <RoleGuard page="reports"><ReportsPage /></RoleGuard>
            } />
            <Route path="/ai" element={
              <RoleGuard page="ai"><AIAssistantPage /></RoleGuard>
            } />
            <Route path="/team" element={
              <RoleGuard page="team"><TeamPage /></RoleGuard>
            } />
            <Route path="/branches" element={
              <RoleGuard page="branches"><BranchesPage /></RoleGuard>
            } />
            <Route path="/settings" element={
              <RoleGuard page="settings"><SettingsPage /></RoleGuard>
            } />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
