import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLogin } from '@/hooks/useAuth';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const login = useLogin();

  const validate = () => {
    const e = {};
    if (!form.email)    e.email    = 'Email is required';
    if (!form.password) e.password = 'Password is required';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = 'Enter a valid email address';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    login.mutate(form);
  };

  const set = (k) => (ev) => setForm((f) => ({ ...f, [k]: ev.target.value }));

  return (
    <div className={styles.page}>

      {/* Back to home */}
      <Link to="/" className={styles.backLink}>
        <svg viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
        </svg>
        Back to Home
      </Link>

      {/* Card */}
      <div className={styles.card}>

        {/* Brand */}
        <div className={styles.cardBrand}>
          <div className={styles.logoWrap}>
            <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="4" y="14" width="4" height="10" rx="1.5" fill="white" fillOpacity="0.9"/>
              <rect x="12" y="8" width="4" height="16" rx="1.5" fill="white"/>
              <rect x="20" y="4" width="4" height="20" rx="1.5" fill="white" fillOpacity="0.9"/>
              <circle cx="6" cy="12" r="2" fill="white" fillOpacity="0.5"/>
              <circle cx="14" cy="6" r="2" fill="white"/>
              <circle cx="22" cy="2" r="2" fill="white" fillOpacity="0.7"/>
              <polyline points="6,12 14,6 22,2" stroke="white" strokeWidth="1.5" strokeOpacity="0.6" fill="none"/>
            </svg>
          </div>
          <h1 className={styles.cardTitle}>Welcome back</h1>
          <p className={styles.cardSub}>Sign in to your SBI account</p>
        </div>

        <div className={styles.divider} />

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Email address</label>
            <input
              className={[styles.input, errors.email ? styles.inputError : ''].join(' ')}
              type="email"
              placeholder="you@company.com"
              value={form.email}
              onChange={set('email')}
              autoComplete="email"
            />
            {errors.email && <span className={styles.errorMsg}>{errors.email}</span>}
          </div>

          <div className={styles.field}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className={styles.label}>Password</label>
              <Link to="/forgot-password" style={{ fontSize: 12, fontWeight: 600, color: '#3b82f6', textDecoration: 'none' }}>
                Forgot password?
              </Link>
            </div>
            <input
              className={[styles.input, errors.password ? styles.inputError : ''].join(' ')}
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={set('password')}
              autoComplete="current-password"
            />
            {errors.password && <span className={styles.errorMsg}>{errors.password}</span>}
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={login.isPending}
          >
            {login.isPending ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className={styles.cardFooter}>
          Don't have an account?{' '}
          <a href="mailto:techcapstone390@gmail.com">Contact us to get access</a>
        </p>
      </div>

      <p className={styles.pageFooter}>© 2026 SBI Platform · AI Business Intelligence</p>

    </div>
  );
}
