import { useSalesSummary } from '@/hooks/useSales';
import { useProducts } from '@/hooks/useProducts';
import { useAuthStore } from '@/store/auth.store';
import { canAccess } from '@/utils/roles';
import { fmt } from '@/utils/formatters';
import Topbar from '@/components/layout/Topbar';
import KpiCard from '@/components/ui/KpiCard';
import Card, { CardHeader } from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import { StatusBadge } from '@/components/ui/Badge';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const role = user?.role;

  const { data: summary }  = useSalesSummary();
  const { data: products } = useProducts({ limit: 5, sort: 'stock', order: 'asc' });

  const stats = summary?.data ?? {};
  const lowStock = products?.data?.filter((p) => (p.stock?.quantity ?? 0) <= (p.stock?.lowStockAt ?? 5)) ?? [];

  const txnCols = [
    { key: 'customer',  label: 'Customer',  render: (v)    => v?.name ?? '—' },
    { key: 'total',     label: 'Amount',    render: (v)    => fmt.currency(v) },
    { key: 'createdAt', label: 'Date',      render: (v)    => fmt.date(v) },
    { key: 'status',    label: 'Status',    render: (v)    => <StatusBadge status={v} /> },
  ];

  const stockCols = [
    { key: 'name',  label: 'Product' },
    { key: 'sku',   label: 'SKU',   render: (v) => <code className="mono">{v}</code> },
    { key: 'stock', label: 'Stock', render: (v) => {
      const qty = v?.quantity ?? 0;
      return <span style={{ color: qty < 10 ? 'var(--color-danger)' : 'var(--color-warning)', fontWeight: 600 }}>{qty}</span>;
    }},
  ];

  return (
    <>
      <Topbar title={`Dashboard — ${user?.branch?.name ?? 'Overview'}`} />
      <div className={styles.content}>

        {/* KPIs */}
        <div className={styles.kpiRow}>
          {canAccess(role, 'reports') && (
            <KpiCard
              label="Revenue (Month)"
              value={fmt.currency(stats.monthlyRevenue)}
              sub={stats.revenueGrowth > 0 ? `▲ ${fmt.percent(stats.revenueGrowth)} vs last month` : '—'}
              subColor="var(--color-success)"
            />
          )}
          {canAccess(role, 'sales') && (
            <KpiCard
              label="Total Sales"
              value={fmt.number(stats.totalSales)}
              sub={`${stats.todaySales ?? 0} today`}
              subColor="var(--color-info)"
            />
          )}
          {canAccess(role, 'customers') && (
            <KpiCard
              label="Customers"
              value={fmt.number(stats.totalCustomers)}
              sub={`${stats.newCustomers ?? 0} this week`}
              subColor="var(--color-primary)"
            />
          )}
          {canAccess(role, 'inventory') && (
            <KpiCard
              label="Low Stock Items"
              value={fmt.number(stats.lowStockCount)}
              sub="Need restock"
              subColor="var(--color-danger)"
            />
          )}
        </div>

        {/* Tables */}
        <div className={styles.bottomRow}>
          {canAccess(role, 'sales') && (
            <Card>
              <CardHeader title="Recent Transactions" />
              <Table
                columns={txnCols}
                data={stats.recentSales ?? []}
                loading={false}
                emptyText="No sales yet."
              />
            </Card>
          )}

          {canAccess(role, 'inventory') && (
            <Card>
              <CardHeader title="Low Stock Alerts" />
              <Table
                columns={stockCols}
                data={lowStock}
                loading={false}
                emptyText="All products stocked."
              />
            </Card>
          )}
        </div>

      </div>
    </>
  );
}
