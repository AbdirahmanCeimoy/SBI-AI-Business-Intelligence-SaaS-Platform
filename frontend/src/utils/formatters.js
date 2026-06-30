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
};
