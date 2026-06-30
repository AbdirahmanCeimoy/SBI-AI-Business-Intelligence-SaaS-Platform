import styles from './Card.module.css';

export default function Card({ children, className = '', padding = true, ...rest }) {
  return (
    <div
      className={[styles.card, padding ? styles.padded : '', className].join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, action }) {
  return (
    <div className={styles.header}>
      <span className={styles.title}>{title}</span>
      {action && <div>{action}</div>}
    </div>
  );
}
