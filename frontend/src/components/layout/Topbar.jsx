import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { useNotifications, useMarkAllRead, useMarkOneRead } from '@/hooks/useNotifications';
import { fmt } from '@/utils/formatters';
import styles from './Topbar.module.css';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function Topbar({ title, actions }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [open, setOpen]       = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const ref       = useRef(null);
  const notifRef  = useRef(null);

  const { data: notifications } = useNotifications();
  const markAllRead = useMarkAllRead();
  const markOneRead = useMarkOneRead();

  const notifList   = Array.isArray(notifications) ? notifications : [];
  const unreadCount  = notifList.filter((n) => !n.isRead).length;

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className={styles.topbar}>
      {/* Left: greeting + title */}
      <div className={styles.titleWrap}>
        <div className={styles.title}>{title}</div>
        <div className={styles.greeting}>{greeting()}, {user?.name?.split(' ')[0] ?? 'there'}</div>
      </div>

      {/* Center: page action buttons */}
      {actions && <div className={styles.actions}>{actions}</div>}

      {/* Search */}
      <div className={styles.searchWrap}>
        <svg className={styles.searchIcon} viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
        </svg>
        <input
          className={styles.searchInput}
          type="text"
          placeholder="Search..."
        />
      </div>

      {/* Right: bell + avatar */}
      <div className={styles.right}>
        {/* Notification bell */}
        <div className={styles.avatarWrap} ref={notifRef}>
          <button className={styles.iconBtn} title="Notifications" onClick={() => setNotifOpen((o) => !o)}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            {unreadCount > 0 && <span className={styles.notifDot} />}
          </button>

          {notifOpen && (
            <div className={[styles.dropdown, styles.notifDropdown].join(' ')}>
              <div className={styles.notifHeader}>
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <button className={styles.markAllBtn} onClick={() => markAllRead.mutate()}>
                    Mark all read
                  </button>
                )}
              </div>
              {notifList.length === 0 ? (
                <div className={styles.notifEmpty}>No notifications yet.</div>
              ) : (
                <div className={styles.notifList}>
                  {notifList.slice(0, 8).map((n) => (
                    <button
                      key={n._id}
                      className={[styles.notifItem, n.isRead ? '' : styles.notifUnread].join(' ')}
                      onClick={() => !n.isRead && markOneRead.mutate(n._id)}
                    >
                      <span className={styles.notifIcon}>
                        {n.type === 'low_stock' ? '⚠️' : n.type === 'sale_alert' ? '💰' : n.type === 'ai_insight' ? '🤖' : '🔔'}
                      </span>
                      <span className={styles.notifBody}>
                        <span className={styles.notifTitle}>{n.title}</span>
                        <span className={styles.notifMsg}>{n.message}</span>
                        <span className={styles.notifTime}>{fmt.timeAgo(n.createdAt)}</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Avatar with dropdown */}
        <div className={styles.avatarWrap} ref={ref}>
          <button
            className={styles.avatar}
            onClick={() => setOpen((o) => !o)}
            title="Account"
          >
            {fmt.initials(user?.name)}
          </button>

          {open && (
            <div className={styles.dropdown}>
              <div style={{ padding: '6px 10px 8px', borderBottom: '1px solid #e2e8f0', marginBottom: 4 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>{user?.name}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{user?.email}</div>
              </div>
              <button className={styles.dropItem} onClick={() => { setOpen(false); navigate('/settings'); }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                My Profile
              </button>
              <button className={styles.dropItem} onClick={() => { setOpen(false); navigate('/settings'); }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                Settings
              </button>
              <div className={styles.dropDivider} />
              <button className={[styles.dropItem, styles.danger].join(' ')} onClick={logout}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
