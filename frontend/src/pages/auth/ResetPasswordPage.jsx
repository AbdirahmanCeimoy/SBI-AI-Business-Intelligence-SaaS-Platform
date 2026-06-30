import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useResetPassword } from '@/hooks/useAuth';
import styles from './LoginPage.module.css';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const [password, setPassword]   = useState('');
  const [confirm, setConfirm]     = useState('');
  const [error, setError]         = useState('');
  const resetPassword = useResetPassword();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password !== confirm) { setError('Passwords do not match'); return; }
    if (password.length < 8)  { setError('Minimum 8 characters'); return; }
    if (!/\d/.test(password)) { setError('Must contain a number'); return; }
    setError('');
    resetPassword.mutate({ token, password });
  };

  return (
    <div className={styles.page}>
      <Link to="/login" className={styles.backLink}>
        <svg viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
        </svg>
        Back to Sign In
      </Link>

      <div className={styles.card}>
        <div className={styles.cardBrand}>
          <div className={styles.logoWrap}>
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h1 className={styles.cardTitle}>Set New Password</h1>
          <p className={styles.cardSub}>Choose a new password for your account</p>
        </div>

        <div className={styles.divider} />

        <form onSubmit={handleSubmit} noValidate className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>New Password</label>
            <input
              className={[styles.input, error ? styles.inputError : ''].join(' ')}
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Confirm New Password</label>
            <input
              className={[styles.input, error ? styles.inputError : ''].join(' ')}
              type="password"
              placeholder="••••••••"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              required
            />
            {error && <span className={styles.errorMsg}>{error}</span>}
          </div>

          <button type="submit" className={styles.submitBtn} disabled={resetPassword.isPending}>
            {resetPassword.isPending ? 'Resetting…' : 'Reset Password'}
          </button>
        </form>
      </div>

      <p className={styles.pageFooter}>© 2026 SBI Platform · AI Business Intelligence</p>
    </div>
  );
}
