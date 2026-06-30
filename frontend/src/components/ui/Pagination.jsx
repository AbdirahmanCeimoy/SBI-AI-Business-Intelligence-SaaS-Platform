import styles from './Pagination.module.css';

export default function Pagination({ page, pages, total, onChange }) {
  if (!pages || pages <= 1) return null;

  const goTo = (p) => { if (p >= 1 && p <= pages) onChange(p); };

  const nums = [];
  const start = Math.max(1, page - 1);
  const end   = Math.min(pages, start + 2);
  for (let i = start; i <= end; i++) nums.push(i);

  return (
    <div className={styles.wrap}>
      {typeof total === 'number' && <span className={styles.total}>{total} total</span>}
      <div className={styles.controls}>
        <button className={styles.btn} disabled={page <= 1} onClick={() => goTo(page - 1)}>‹ Prev</button>
        {start > 1 && (
          <>
            <button className={styles.btn} onClick={() => goTo(1)}>1</button>
            {start > 2 && <span className={styles.ellipsis}>…</span>}
          </>
        )}
        {nums.map((n) => (
          <button
            key={n}
            className={[styles.btn, n === page ? styles.active : ''].join(' ')}
            onClick={() => goTo(n)}
          >
            {n}
          </button>
        ))}
        {end < pages && (
          <>
            {end < pages - 1 && <span className={styles.ellipsis}>…</span>}
            <button className={styles.btn} onClick={() => goTo(pages)}>{pages}</button>
          </>
        )}
        <button className={styles.btn} disabled={page >= pages} onClick={() => goTo(page + 1)}>Next ›</button>
      </div>
    </div>
  );
}
