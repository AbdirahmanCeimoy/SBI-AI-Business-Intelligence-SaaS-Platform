import { useState } from 'react';
import { useBranches, useCreateBranch, useUpdateBranch, useDeleteBranch } from '@/hooks/useBranches';
import { useUsers } from '@/hooks/useUsers';
import { fmt } from '@/utils/formatters';
import Topbar from '@/components/layout/Topbar';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import styles from './BranchesPage.module.css';

const EMPTY_FORM = { name: '', address: '', phone: '', manager_id: '' };

export default function BranchesPage() {
  const { data, isLoading } = useBranches();
  const { data: usersData }  = useUsers();
  const createBranch = useCreateBranch();
  const updateBranch = useUpdateBranch();
  const deleteBranch = useDeleteBranch();

  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const branches = Array.isArray(data) ? data : [];
  const managers  = (Array.isArray(usersData) ? usersData : [])
    .filter((u) => u.role === 'branch_manager');

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const openCreate = () => { setForm(EMPTY_FORM); setEditingId(null); setShowModal(true); };
  const openEdit = (b) => {
    setForm({ name: b.name, address: b.address ?? '', phone: b.phone ?? '', manager_id: b.manager_id?._id ?? '' });
    setEditingId(b._id);
    setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); setEditingId(null); };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { name: form.name, address: form.address, phone: form.phone };
    payload.manager_id = form.manager_id || null;

    if (editingId) {
      updateBranch.mutate({ id: editingId, data: payload }, { onSuccess: closeModal });
    } else {
      createBranch.mutate(payload, { onSuccess: () => { closeModal(); setForm(EMPTY_FORM); } });
    }
  };

  const isPending = createBranch.isPending || updateBranch.isPending;

  return (
    <>
      <Topbar title="Branches" actions={<Button onClick={openCreate}>+ Add Branch</Button>} />

      <div className={styles.content}>
        {isLoading ? (
          <p className={styles.empty}>Loading branches…</p>
        ) : branches.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🏢</div>
            <p>No branches yet. Add your first location.</p>
            <Button onClick={openCreate}>Add Branch</Button>
          </div>
        ) : (
          <div className={styles.grid}>
            {branches.map((b) => (
              <div key={b._id} className={styles.card}>
                <div className={styles.cardHead}>
                  <div className={styles.icon}>🏢</div>
                  <div className={styles.meta}>
                    <div className={styles.name}>{b.name}</div>
                    {b.address && <div className={styles.address}>📍 {b.address}</div>}
                  </div>
                  <span className={styles.activeTag} style={{ color: b.isActive ? 'var(--color-success)' : 'var(--color-danger)' }}>
                    ● {b.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className={styles.cardBody}>
                  {b.phone && <div className={styles.detail}>📞 {b.phone}</div>}
                  <div className={styles.detail}>
                    👤 Manager: {b.manager_id?.name ?? <span className={styles.unassigned}>Unassigned</span>}
                  </div>
                </div>

                <div className={styles.cardFoot}>
                  <span className={styles.joinDate}>Added {fmt.date(b.createdAt)}</span>
                  <div className={styles.cardActions}>
                    <button className={styles.editBtn} onClick={() => openEdit(b)}>Edit</button>
                    <button className={styles.removeBtn} onClick={() => setConfirmId(b._id)}>Remove</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={showModal} onClose={closeModal} title={editingId ? 'Edit Branch' : 'Add Branch'} size="md">
        <form onSubmit={handleSubmit} className={styles.form}>
          <Input label="Branch Name" value={form.name} onChange={set('name')} placeholder="e.g. Hodan Branch" required />
          <Input label="Address" value={form.address} onChange={set('address')} placeholder="e.g. Mogadishu, Hodan District" />
          <Input label="Phone" value={form.phone} onChange={set('phone')} placeholder="+252 61 234 5678" />

          <div className={styles.field}>
            <label className={styles.label}>Branch Manager (optional)</label>
            <select className={styles.select} value={form.manager_id} onChange={set('manager_id')}>
              <option value="">— Unassigned —</option>
              {managers.map((m) => (
                <option key={m._id} value={m._id}>{m.name} ({m.email})</option>
              ))}
            </select>
            {managers.length === 0 && (
              <span className={styles.roleHint}>No branch managers yet — add one from the Team page first.</span>
            )}
          </div>

          <div className={styles.modalFoot}>
            <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Saving…' : editingId ? 'Save Changes' : 'Add Branch'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!confirmId} onClose={() => setConfirmId(null)} title="Remove Branch?" size="sm">
        <p style={{ color: 'var(--color-ink-3)', fontSize: 14, marginBottom: 20 }}>
          Staff assigned to this branch will need to be reassigned.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={() => setConfirmId(null)}>Cancel</Button>
          <Button
            variant="danger"
            disabled={deleteBranch.isPending}
            onClick={() => deleteBranch.mutate(confirmId, { onSuccess: () => setConfirmId(null) })}
          >
            {deleteBranch.isPending ? 'Removing…' : 'Remove'}
          </Button>
        </div>
      </Modal>
    </>
  );
}
