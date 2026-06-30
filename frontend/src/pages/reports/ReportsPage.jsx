import { useQuery } from '@tanstack/react-query';
import { reportsApi } from '@/api/reports.api';
import { fmt } from '@/utils/formatters';
import Topbar from '@/components/layout/Topbar';
import Card, { CardHeader } from '@/components/ui/Card';
import KpiCard from '@/components/ui/KpiCard';
import Button from '@/components/ui/Button';
import styles from './ReportsPage.module.css';

export default function ReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['reports-financial'],
    queryFn: () => reportsApi.getFinancial().then((r) => r.data),
    staleTime: 300_000,
  });

  const stats = data?.data ?? {};

  const handleExport = () => {
    reportsApi.export('csv').then((res) => {
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url; a.download = `sbi-report-${Date.now()}.csv`;
      a.click(); URL.revokeObjectURL(url);
    });
  };

  return (
    <>
      <Topbar title="Reports" actions={<Button onClick={handleExport} variant="secondary">↓ Export CSV</Button>} />
      <div className={styles.content}>
        <div className={styles.kpiRow}>
          <KpiCard label="Total Revenue"    value={fmt.currency(stats.totalRevenue)}    sub="All time" />
          <KpiCard label="Total Expenses"   value={fmt.currency(stats.totalExpenses)}   sub="All time" subColor="var(--color-danger)" />
          <KpiCard label="Net Profit"       value={fmt.currency(stats.netProfit)}       sub={fmt.percent(stats.margin) + ' margin'} subColor="var(--color-success)" />
          <KpiCard label="Tax Liability"    value={fmt.currency(stats.taxPayable)}      sub="Current period" subColor="var(--color-warning)" />
        </div>

        <div className={styles.grid}>
          <Card>
            <CardHeader title="Revenue by Month" />
            {isLoading ? (
              <p style={{ fontSize: 12, color: 'var(--color-ink-4)', padding: '20px 0' }}>Loading…</p>
            ) : (stats.monthlyRevenue ?? []).every((m) => m.revenue === 0) ? (
              <div className={styles.emptyChart}>
                <span>📊</span>
                <span>No revenue data yet — record your first sale</span>
              </div>
            ) : (
              <div className={styles.barChart}>
                {(stats.monthlyRevenue ?? []).map((m) => (
                  <div key={m.month} className={styles.barItem}>
                    <div
                      className={styles.bar}
                      style={{ height: `${Math.max(4, (m.revenue / (stats.maxMonthly ?? 1)) * 90)}px` }}
                      title={`${m.month}: ${fmt.currency(m.revenue)}`}
                    />
                    <span className={styles.barLabel}>{m.month}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader title="Cost by Category" />
            {(stats.expenseBreakdown ?? []).length === 0 ? (
              <div className={styles.emptyChart}>
                <span>📦</span>
                <span>No category cost data yet</span>
              </div>
            ) : (stats.expenseBreakdown ?? []).map((e) => (
              <div key={e.label} className={styles.expRow}>
                <span className={styles.expLabel}>{e.label}</span>
                <div className={styles.expBarBg}>
                  <div className={styles.expBar} style={{ width: `${e.pct}%` }} />
                </div>
                <span className={styles.expVal}>{fmt.currency(e.amount)}</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </>
  );
}
