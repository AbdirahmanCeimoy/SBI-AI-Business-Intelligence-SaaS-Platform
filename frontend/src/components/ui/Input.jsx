import styles from './Input.module.css';

export default function Input({
  label,
  error,
  id,
  type = 'text',
  required = false,
  ...rest
}) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className={styles.wrap}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label} {required && <span className={styles.req} aria-hidden>*</span>}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        className={[styles.input, error ? styles.error : ''].join(' ')}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-err` : undefined}
        {...rest}
      />
      {error && (
        <p id={`${inputId}-err`} className={styles.errMsg} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
