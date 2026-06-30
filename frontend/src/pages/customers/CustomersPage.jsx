import { useState } from 'react';
import { useCustomers, useCreateCustomer } from '@/hooks/useCustomers';
import { fmt } from '@/utils/formatters';
import Topbar from '@/components/layout/Topbar';
import Card, { CardHeader } from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Pagination from '@/components/ui/Pagination';

export default function CustomersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage]     = useState(1);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm]     = useState({ name: '', phone: '', email: '', address: '' });

  const { data, isLoading } = useCustomers({ search, page, limit: 20 });
  const createCustomer      = useCreateCustomer();

  const customers  = data?.data ?? [];
  const pagination = data?.pagination ?? {};

  const handleSearch = (v) => { setSearch(v); setPage(1); };

  const cols = [
    { key: 'name',        label: 'Name' },
    { key: 'phone',       label: 'Phone',     render: (v) => <code className="mono">{v}</code> },
    { key: 'email',       label: 'Email' },
    { key: 'totalSpent',  label: 'Total Spent', render: (v) => fmt.currency(v ?? 0) },
    { key: 'createdAt',   label: 'Joined',    render: (v) => fmt.date(v) },
  ];

  const handleCreate = (e) => {
    e.preventDefault();
    createCustomer.mutate(form, { onSuccess: () => { setShowAdd(false); setForm({ name:'',phone:'',email:'',address:'' }); }});
  };

  return (
    <>
      <Topbar title="Customers" actions={<Button onClick={() => setShowAdd(true)}>+ Add Customer</Button>} />
      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <input
          style={{ width: 320, padding: '7px 12px', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: 12, outline: 'none', background: 'var(--color-surface)' }}
          placeholder="Search customers…"
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
        />
        <Card>
          <CardHeader title={`Customers (${pagination.total ?? customers.length})`} />
          <Table columns={cols} data={customers} loading={isLoading} />
          <Pagination page={pagination.page ?? page} pages={pagination.pages} total={pagination.total} onChange={setPage} />
        </Card>
      </div>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Customer" size="md">
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input label="Full Name" required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
          <Input label="Address" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
          <Button type="submit" fullWidth loading={createCustomer.isPending}>Add Customer</Button>
        </form>
      </Modal>
    </>
  );
}
