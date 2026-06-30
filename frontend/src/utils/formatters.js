export const fmt = {
  currency: (n, currency = 'USD') =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(n ?? 0),

  number: (n) => new Intl.NumberFormat('en-US').format(n ?? 0),

  percent: (n, decimals = 1) => `${Number(n ?? 0).toFixed(decimals)}%`,

  date: (d) => new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(d)),

  dateTime: (d) => new Intl.DateTimeFormat('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(d)),

  initials: (name = '') =>
    name.split(' ').slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join(''),

  timeAgo: (d) => {
    const seconds = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
    if (seconds < 60)   return 'just now';
    const mins = Math.floor(seconds / 60);
    if (mins < 60)      return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24)     return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7)       return `${days}d ago`;
    return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(new Date(d));
  },
};
