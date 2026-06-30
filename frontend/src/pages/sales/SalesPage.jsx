import { useState, useCallback } from 'react';
import { useSales, useCreateSale } from '@/hooks/useSales';
import { useCustomers } from '@/hooks/useCustomers';
import { useProducts } from '@/hooks/useProducts';
import { fmt } from '@/utils/formatters';
import Topbar from '@/components/layout/Topbar';
import Card, { CardHeader } from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Pagination from '@/components/ui/Pagination';
import { StatusBadge } from '@/components/ui/Badge';
import styles from './SalesPage.module.css';

const PAYMENT_METHODS = [
  { value: 'cash',     label: 'Cash' },
  { value: 'card',     label: 'Card' },
  { value: 'evc_plus', label: 'EVC Plus' },
  { value: 'zaad',     label: 'Zaad' },
  { value: 'sahal',    label: 'Sahal' },
  { value: 'mobile',   label: 'Mobile Money' },
];

const EMPTY_FORM = {
  customer_id:   '',
  items:         [],
  paymentMethod: 'cash',
  discount:      0,
  tax:           0,
};

export default function SalesPage() {
  const [showNew, setShowNew] = useState(false);
  const [search,  setSearch]  = useState('');
  const [page,    setPage]    = useState(1);
  const [form,    setForm]    = useState(EMPTY_FORM);

  const { data: salesData, isLoading } = useSales({ search, page, limit: 20 });
  const { data: custData }             = useCustomers();
  const { data: prodData }             = useProducts({ limit: 200 });
  const createSale = useCreateSale();

  const sales     = salesData?.data ?? salesData?.sales ?? [];
  const customers = custData?.data  ?? [];
  const products  = prodData?.data  ?? [];
  const salesTotal = salesData?.pagination?.total ?? salesData?.total;
  const salesPages = salesData?.pagination?.pages ?? salesData?.pages;
  const salesPage  = salesData?.pagination?.page  ?? salesData?.page ?? page;

  const handleSearch = (v) => { setSearch(v); setPage(1); };

  /* ── Column definitions ─────────────────────────────────── */
  const cols = [
    { key: 'invoiceNumber', label: 'Invoice',  render: (v) => <code className="mono">{v ?? '—'}</code> },
    { key: 'customer_id',   label: 'Customer', render: (v, r) => r.customer_id?.name ?? v?.name ?? '—' },
    { key: 'totalAmount',   label: 'Total',    render: (v) => fmt.currency(v) },
    { key: 'paymentMethod', label: 'Method',   render: (v) => v?.replace('_', ' ').toUpperCase() },
    { key: 'createdAt',     label: 'Date',     render: (v) => fmt.date(v) },
    { key: 'paymentStatus', label: 'Status',   render: (v) => <StatusBadge status={v ?? 'paid'} /> },
  ];

  /* ── Item helpers ───────────────────────────────────────── */
  const addItem = () =>
    setForm((f) => ({ ...f, items: [...f.items, { product_id: '', quantity: 1 }] }));

  const removeItem = (idx) =>
    setForm((f) => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));

  const updateItem = useCallback((idx, field, value) => {
    setForm((f) => {
      const items = f.items.map((it, i) =>
        i === idx ? { ...it, [field]: value } : it
      );
      return { ...f, items };
    });
  }, []);

  const getProduct = (id) => products.find((p) => p._id === id);

  /* ── Totals ─────────────────────────────────────────────── */
  const subtotal = form.items.reduce((sum, it) => {
    const p = getProduct(it.product_id);
    return sum + (p ? p.price * Number(it.quantity || 0) : 0);
  }, 0);
  const total = subtotal - Number(form.discount || 0) + Number(form.tax || 0);

  /* ── Submit ─────────────────────────────────────────────── */
  const handleCreate = (e) => {
    e.preventDefault();
    createSale.mutate(
      {
        customer_id:   form.customer_id,
        paymentMethod: form.paymentMethod,
        discount:      Number(form.discount) || 0,
        tax:           Number(form.tax)      || 0,
        items: form.items.map((it) => ({
          product_id: it.product_id,
          quantity:   Number(it.quantity),
        })),
      },
      {
        onSuccess: () => {
          setShowNew(false);
          setForm(EMPTY_FORM);
        },
      }
    );
  };

  const canSubmit =
    form.customer_id &&
    form.items.length > 0 &&
    form.items.every((it) => it.product_id && Number(it.quantity) >= 1);

  return (
    <>
      <Topbar
        title="Sales"
        actions={<Button onClick={() => setShowNew(true)}>+ New Sale</Button>}
      />
      <div className={styles.content}>
        <div className={styles.filters}>
          <input
            className={styles.search}
            placeholder="Search by invoice number..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>

        <Card>
          <CardHeader title={`All Sales (${salesTotal ?? (Array.isArray(sales) ? sales.length : 0)})`} />
          <Table columns={cols} data={Array.isArray(sales) ? sales : []} loading={isLoading} />
          <Pagination page={salesPage} pages={salesPages} total={salesTotal} onChange={setPage} />
        </Card>
      </div>

      {/* ── New Sale Modal ─────────────────────────────────── */}
      <Modal open={showNew} onClose={() => { setShowNew(false); setForm(EMPTY_FORM); }} title="New Sale" size="lg">
        <form onSubmit={handleCreate} className={styles.newForm}>

          {/* Customer + Payment */}
          <div className={styles.formRow}>
            <div>
              <label className={styles.label}>Customer *</label>
              <select
                className={styles.select}
                value={form.customer_id}
                onChange={(e) => setForm((f) => ({ ...f, customer_id: e.target.value }))}
                required
              >
                <option value="">Select customer…</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={styles.label}>Payment Method *</label>
              <select
                className={styles.select}
                value={form.paymentMethod}
                onChange={(e) => setForm((f) => ({ ...f, paymentMethod: e.target.value }))}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Products */}
          <div className={styles.itemsSection}>
            <div className={styles.itemsHeader}>
              <span className={styles.itemsTitle}>Products *</span>
              <button type="button" className={styles.addItemBtn} onClick={addItem}>
                + Add Product
              </button>
            </div>

            {form.items.length === 0 ? (
              <div className={styles.itemsEmpty}>
                Click "+ Add Product" to add items to this sale
              </div>
            ) : (
              <>
                <div className={styles.itemsColHeaders}>
                  <span className={styles.colHeader}>Product</span>
                  <span className={styles.colHeader}>Qty</span>
                  <span className={styles.colHeader}>Unit Price</span>
                  <span className={styles.colHeader}>Subtotal</span>
                  <span />
                </div>

                {form.items.map((item, idx) => {
                  const prod    = getProduct(item.product_id);
                  const qty     = Number(item.quantity) || 0;
                  const price   = prod?.price ?? 0;
                  const sub     = price * qty;
                  const noStock = prod && qty > (prod.stock?.quantity ?? 0);

                  return (
                    <div key={idx} className={styles.itemRow}
                      style={noStock ? { borderColor: '#fca5a5', background: '#fff5f5' } : {}}>
                      <select
                        className={styles.itemSelect}
                        value={item.product_id}
                        onChange={(e) => updateItem(idx, 'product_id', e.target.value)}
                        required
                      >
                        <option value="">Select product…</option>
                        {products.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.name} (Stock: {p.stock?.quantity ?? 0})
                          </option>
                        ))}
                      </select>

                      <input
                        className={styles.itemQty}
                        type="number"
                        min="1"
                        max={prod?.stock?.quantity ?? 9999}
                        value={item.quantity}
                        onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                        required
                      />

                      <div className={styles.itemPrice}>
                        {prod ? fmt.currency(price) : '—'}
                      </div>

                      <div className={styles.itemSubtotal}>
                        {prod ? fmt.currency(sub) : '—'}
                      </div>

                      <button type="button" className={styles.removeBtn} onClick={() => removeItem(idx)}>
                        ×
                      </button>
                    </div>
                  );
                })}
              </>
            )}
          </div>

          {/* Discount + Tax */}
          {form.items.length > 0 && (
            <div className={styles.formRow}>
              <div>
                <label className={styles.label}>Discount ($)</label>
                <input
                  className={styles.select}
                  type="number" min="0" step="0.01"
                  value={form.discount}
                  onChange={(e) => setForm((f) => ({ ...f, discount: e.target.value }))}
                  style={{ height: 40 }}
                />
              </div>
              <div>
                <label className={styles.label}>Tax ($)</label>
                <input
                  className={styles.select}
                  type="number" min="0" step="0.01"
                  value={form.tax}
                  onChange={(e) => setForm((f) => ({ ...f, tax: e.target.value }))}
                  style={{ height: 40 }}
                />
              </div>
            </div>
          )}

          {/* Order Summary */}
          {form.items.length > 0 && (
            <div className={styles.summary}>
              <div className={styles.summaryRow}>
                <span className={styles.summaryLabel}>Subtotal</span>
                <span className={styles.summaryValue}>{fmt.currency(subtotal)}</span>
              </div>
              {Number(form.discount) > 0 && (
                <div className={styles.summaryRow}>
                  <span className={styles.summaryLabel}>Discount</span>
                  <span className={styles.summaryValue} style={{ color: '#16a34a' }}>
                    − {fmt.currency(Number(form.discount))}
                  </span>
                </div>
              )}
              {Number(form.tax) > 0 && (
                <div className={styles.summaryRow}>
                  <span className={styles.summaryLabel}>Tax</span>
                  <span className={styles.summaryValue}>{fmt.currency(Number(form.tax))}</span>
                </div>
              )}
              <div className={styles.summaryDivider} />
              <div className={[styles.summaryRow, styles.summaryTotal].join(' ')}>
                <span className={styles.summaryLabel}>Total</span>
                <span className={styles.summaryValue}>{fmt.currency(total)}</span>
              </div>
            </div>
          )}

          <Button
            type="submit"
            fullWidth
            loading={createSale.isPending}
            disabled={!canSubmit}
          >
            Create Sale — {fmt.currency(total)}
          </Button>
        </form>
      </Modal>
    </>
  );
}
