import { NavLink } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { canAccess, ROLE_LABELS } from '@/utils/roles';
import { fmt } from '@/utils/formatters';
import styles from './Sidebar.module.css';

const NAV = [
  { key: 'dashboard',  label: 'Dashboard',    to: '/dashboard', icon: '⊞' },
  { key: 'sales',      label: 'Sales',         to: '/sales',     icon: '🧾' },
  { key: 'inventory',  label: 'Inventory',     to: '/inventory', icon: '📦' },
  { key: 'customers',  label: 'Customers',     to: '/customers', icon: '👥' },
  { key: 'reports',    label: 'Reports',       to: '/reports',   icon: '📊' },
  { key: 'ai',         label: 'AI Assistant',  to: '/ai',        icon: '🤖' },
];

const OTHER_NAV = [
  { key: 'team',      label: 'Team',      to: '/team',      icon: '👤' },
  { key: 'branches',  label: 'Branches',  to: '/branches',  icon: '🏢' },
  { key: 'settings',  label: 'Settings',  to: '/settings',  icon: '⚙️' },
];

export default function Sidebar() {
  const user = useAuthStore((s) => s.user);
  const role = user?.role;

  const renderItem = (item) => {
    if (!canAccess(role, item.key)) return null;
    return (
      <NavLink
        key={item.key}
        to={item.to}
        className={({ isActive }) =>
          [styles.navItem, isActive ? styles.active : ''].join(' ')
        }
      >
        <span className={styles.navIcon} aria-hidden>{item.icon}</span>
        {item.label}
      </NavLink>
    );
  };

  return (
    <aside className={styles.sidebar}>
      {/* Logo */}
      <div className={styles.logo}>
        <div className={styles.logoMark}>S</div>
        <div>
          <div className={styles.logoName}>SBI</div>
          <div className={styles.logoSub}>Business Intelligence</div>
        </div>
      </div>

      {/* Main nav */}
      <nav className={styles.nav} aria-label="Main navigation">
        <div className={styles.navLabel}>Menu</div>
        {NAV.map(renderItem)}

        {OTHER_NAV.some((item) => canAccess(role, item.key)) && (
          <>
            <div className={styles.navLabel} style={{ marginTop: 12 }}>Other</div>
            {OTHER_NAV.map(renderItem)}
          </>
        )}
      </nav>

      {/* User card */}
      <div className={styles.bottom}>
        <div className={styles.roleCard}>
          <div className={styles.roleAvatar}>
            {fmt.initials(user?.name)}
          </div>
          <div className={styles.roleInfo}>
            <div className={styles.roleLabel}>Logged in as</div>
            <div className={styles.roleName}>{user?.name ?? '—'}</div>
            <div className={styles.roleRole}>{ROLE_LABELS[role] ?? role}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
