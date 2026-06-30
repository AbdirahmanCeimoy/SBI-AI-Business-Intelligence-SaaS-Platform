import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForgotPassword } from '@/hooks/useAuth';
import styles from './LoginPage.module.css';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent]   = useState(false);
  const forgotPassword = useForgotPassword();

  const handleSubmit = (e) => {
    e.preventDefault();
    forgotPassword.mutate({ email }, { onSuccess: () => setSent(true) });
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
          <h1 className={styles.cardTitle}>Forgot Password?</h1>
          <p className={styles.cardSub}>Enter your email and we'll send you a reset link</p>
        </div>

        <div className={styles.divider} />

        {sent ? (
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.6, marginBottom: 20 }}>
              If <strong>{email}</strong> is registered, a password reset link has been sent. Check your inbox (and spam folder).
            </p>
            <Link to="/login" className={styles.submitBtn} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
              Back to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className={styles.form}>
            <div className={styles.field}>
              <label className={styles.label}>Email address</label>
              <input
                className={styles.input}
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <button type="submit" className={styles.submitBtn} disabled={forgotPassword.isPending}>
              {forgotPassword.isPending ? 'Sending…' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <p className={styles.cardFooter}>
          Remembered your password?{' '}
          <Link to="/login">Sign in</Link>
        </p>
      </div>

      <p className={styles.pageFooter}>© 2026 SBI Platform · AI Business Intelligence</p>
    </div>
  );
}
