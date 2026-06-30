import styles from './KpiCard.module.css';

export default function KpiCard({ label, value, sub, subColor, icon }) {
  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <span className={styles.label}>{label}</span>
        {icon && <span className={styles.icon}>{icon}</span>}
      </div>
      <div className={styles.value}>{value}</div>
      {sub && (
        <div className={styles.sub} style={{ color: subColor ?? 'var(--color-ink-4)' }}>
          {sub}
        </div>
      )}
    </div>
  );
}
