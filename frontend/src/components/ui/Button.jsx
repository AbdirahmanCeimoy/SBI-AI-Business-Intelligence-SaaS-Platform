import styles from './Button.module.css';

const VARIANTS = { primary: 'primary', secondary: 'secondary', danger: 'danger', ghost: 'ghost' };
const SIZES    = { sm: 'sm', md: 'md', lg: 'lg' };

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  type = 'button',
  onClick,
  ...rest
}) {
  return (
    <button
      type={type}
      className={[
        styles.btn,
        styles[VARIANTS[variant] ?? 'primary'],
        styles[SIZES[size] ?? 'md'],
        fullWidth ? styles.full : '',
      ].join(' ')}
      disabled={disabled || loading}
      onClick={onClick}
      {...rest}
    >
      {loading && <span className={styles.spinner} aria-hidden="true" />}
      {children}
    </button>
  );
}
