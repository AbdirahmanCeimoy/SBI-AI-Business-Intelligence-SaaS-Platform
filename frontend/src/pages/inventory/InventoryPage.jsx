import { useState } from 'react';
import { useProducts, useRestockProduct, useCreateProduct, useDeleteProduct } from '@/hooks/useProducts';
import { fmt } from '@/utils/formatters';
import Topbar from '@/components/layout/Topbar';
import Card, { CardHeader } from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Pagination from '@/components/ui/Pagination';
import { StatusBadge } from '@/components/ui/Badge';
import styles from './InventoryPage.module.css';

function stockStatus(s) {
  if (s === 0)   return 'out';
  if (s < 20)    return 'low';
  return 'in_stock';
}

export default function InventoryPage() {
  const [search, setSearch]     = useState('');
  const [page, setPage]         = useState(1);
  const [showAdd, setShowAdd]   = useState(false);
  const [restock, setRestock]   = useState(null);
  const [qty, setQty]           = useState('');
  const [form, setForm]         = useState({ name: '', sku: '', price: '', cost: '', stock: '', category: '' });

  const { data, isLoading }  = useProducts({ search, page, limit: 20 });
  const createProduct        = useCreateProduct();
  const restockProduct       = useRestockProduct();
  const deleteProduct        = useDeleteProduct();

  const products   = data?.data ?? [];
  const pagination = data?.pagination ?? {};

  const handleSearch = (v) => { setSearch(v); setPage(1); };

  const cols = [
    { key: 'name',      label: 'Product' },
    { key: 'sku',       label: 'SKU',      render: (v) => <code className="mono">{v}</code> },
    { key: 'category',  label: 'Category' },
    { key: 'price',     label: 'Price',    render: (v) => fmt.currency(v) },
    { key: 'costPrice', label: 'Cost',     render: (v) => fmt.currency(v) },
    { key: 'stock',     label: 'Stock',    render: (v) => {
      const q = v?.quantity ?? 0;
      return (
        <span style={{ fontWeight: 700, color: q === 0 ? 'var(--color-danger)' : q < 20 ? 'var(--color-warning)' : 'var(--color-success)' }}>
          {q}
        </span>
      );
    }},
    { key: 'stock',     label: 'Status',   render: (v) => <StatusBadge status={stockStatus(v?.quantity ?? 0)} /> },
    { key: '_id',       label: '',          render: (v, r) => (
      <div style={{ display: 'flex', gap: 6 }}>
        <Button size="sm" variant="secondary" onClick={() => { setRestock(r); setQty(''); }}>Restock</Button>
        <Button size="sm" variant="danger" onClick={() => { if (confirm('Delete product?')) deleteProduct.mutate(v); }}>Del</Button>
      </div>
    )},
  ];

  const handleCreate = (e) => {
    e.preventDefault();
    createProduct.mutate(
      {
        name:      form.name,
        sku:       form.sku,
        price:     Number(form.price),
        costPrice: Number(form.cost),
        stock:     { quantity: Number(form.stock) || 0 },
        category:  form.category,
      },
      { onSuccess: () => { setShowAdd(false); setForm({ name: '', sku: '', price: '', cost: '', stock: '', category: '' }); } },
    );
  };

  const handleRestock = (e) => {
    e.preventDefault();
    restockProduct.mutate({ id: restock._id, data: { quantity: Number(qty) } }, { onSuccess: () => setRestock(null) });
  };

  return (
    <>
      <Topbar title="Inventory" actions={<Button onClick={() => setShowAdd(true)}>+ Add Product</Button>} />
      <div className={styles.content}>
        <input className={styles.search} placeholder="Search products…" value={search} onChange={(e) => handleSearch(e.target.value)} />
        <Card>
          <CardHeader title={`Products (${pagination.total ?? products.length})`} />
          <Table columns={cols} data={products} loading={isLoading} />
          <Pagination page={pagination.page ?? page} pages={pagination.pages} total={pagination.total} onChange={setPage} />
        </Card>
      </div>

      {/* Add product modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Product" size="md">
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input label="Product Name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          <Input label="SKU" value={form.sku} onChange={(e) => setForm((f) => ({ ...f, sku: e.target.value }))} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Price ($)" type="number" required value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} />
            <Input label="Cost ($)"  type="number" required value={form.cost}  onChange={(e) => setForm((f) => ({ ...f, cost: e.target.value }))} />
          </div>
          <Input label="Initial Stock" type="number" value={form.stock} onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))} />
          <Input label="Category" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} />
          <Button type="submit" fullWidth loading={createProduct.isPending}>Add Product</Button>
        </form>
      </Modal>

      {/* Restock modal */}
      <Modal open={!!restock} onClose={() => setRestock(null)} title={`Restock — ${restock?.name}`} size="sm">
        <form onSubmit={handleRestock} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <p style={{ fontSize: 12, color: 'var(--color-ink-3)' }}>Current stock: <strong>{restock?.stock?.quantity ?? 0}</strong></p>
          <Input label="Quantity to add" type="number" required value={qty} onChange={(e) => setQty(e.target.value)} />
          <Button type="submit" fullWidth loading={restockProduct.isPending}>Update Stock</Button>
        </form>
      </Modal>
    </>
  );
}
