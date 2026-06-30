import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { canAccess } from '@/utils/roles';

export default function RoleGuard({ page, children }) {
  const role = useAuthStore((s) => s.user?.role);

  if (!canAccess(role, page)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
