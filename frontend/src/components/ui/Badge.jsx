import { ROLE_COLORS, ROLE_LABELS } from '@/utils/roles';

const STATUS_MAP = {
  paid:     { bg: 'var(--color-success-bg)', color: 'var(--color-success)' },
  pending:  { bg: 'var(--color-warning-bg)', color: 'var(--color-warning)' },
  partial:  { bg: 'var(--color-info-bg)',    color: 'var(--color-info)' },
  overdue:  { bg: 'var(--color-danger-bg)',  color: 'var(--color-danger)' },
  active:   { bg: 'var(--color-success-bg)', color: 'var(--color-success)' },
  inactive: { bg: 'var(--color-muted)',      color: 'var(--color-ink-4)' },
  low:      { bg: 'var(--color-danger-bg)',  color: 'var(--color-danger)' },
  in_stock: { bg: 'var(--color-success-bg)', color: 'var(--color-success)' },
  out:      { bg: 'var(--color-muted)',      color: 'var(--color-ink-4)' },
};

const baseStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  padding: '2px 8px',
  borderRadius: 'var(--radius-pill)',
  fontSize: '11px',
  fontWeight: 600,
  whiteSpace: 'nowrap',
};

export function StatusBadge({ status }) {
  const s = STATUS_MAP[status?.toLowerCase()] ?? STATUS_MAP.inactive;
  return (
    <span style={{ ...baseStyle, background: s.bg, color: s.color }}>
      {status}
    </span>
  );
}

export function RoleBadge({ role }) {
  const c = ROLE_COLORS[role] ?? { bg: '#f3f4f6', color: '#6b7280' };
  return (
    <span style={{ ...baseStyle, background: c.bg, color: c.color }}>
      {ROLE_LABELS[role] ?? role}
    </span>
  );
}

export function Badge({ children, bg, color }) {
  return (
    <span style={{ ...baseStyle, background: bg ?? 'var(--color-muted)', color: color ?? 'var(--color-ink-3)' }}>
      {children}
    </span>
  );
}
