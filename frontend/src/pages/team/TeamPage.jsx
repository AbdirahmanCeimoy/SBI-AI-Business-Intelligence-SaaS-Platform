import { useState } from 'react';
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser } from '@/hooks/useUsers';
import { useAuthStore } from '@/store/auth.store';
import { ROLES, ROLE_LABELS, ROLE_COLORS } from '@/utils/roles';
import { fmt } from '@/utils/formatters';
import Topbar from '@/components/layout/Topbar';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { RoleBadge } from '@/components/ui/Badge';
import styles from './TeamPage.module.css';

const ASSIGNABLE_ROLES = [
  { value: ROLES.BRANCH_MANAGER,    label: 'Branch Manager' },
  { value: ROLES.SALES_OFFICER,     label: 'Sales Officer' },
  { value: ROLES.INVENTORY_OFFICER, label: 'Inventory Officer' },
  { value: ROLES.ACCOUNTANT,        label: 'Accountant' },
];

const EMPTY_FORM = { name: '', email: '', password: '', role: ROLES.SALES_OFFICER };

export default function TeamPage() {
  const currentUser = useAuthStore((s) => s.user);
  const { data, isLoading } = useUsers();
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const [showModal, setShowModal]   = useState(false);
  const [form, setForm]             = useState(EMPTY_FORM);
  const [editingId, setEditingId]   = useState(null);
  const [confirmId, setConfirmId]   = useState(null);
  const [showPw, setShowPw]         = useState(false);

  // backend returns array directly
  const members = Array.isArray(data) ? data : [];

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setShowPw(false);
    setShowModal(true);
  };

  const openEdit = (u) => {
    setForm({ name: u.name, email: u.email, password: '', role: u.role });
    setEditingId(u._id);
    setShowPw(false);
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditingId(null); };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { name: form.name, email: form.email, role: form.role };
    if (!editingId || form.password) payload.password = form.password;

    if (editingId) {
      updateUser.mutate({ id: editingId, data: payload }, { onSuccess: closeModal });
    } else {
      createUser.mutate(payload, { onSuccess: () => { closeModal(); setForm(EMPTY_FORM); } });
    }
  };

  const isPending = createUser.isPending || updateUser.isPending;

  return (
    <>
      <Topbar
        title="Team"
        actions={<Button onClick={openCreate}>+ Add Member</Button>}
      />

      <div className={styles.content}>
        {isLoading ? (
          <p className={styles.empty}>Loading…</p>
        ) : members.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>👤</div>
            <p>No team members yet. Add your first staff member.</p>
            <Button onClick={openCreate}>Add Member</Button>
          </div>
        ) : (
          <div className={styles.grid}>
            {members.map((m) => {
              const colors = ROLE_COLORS[m.role] ?? { bg: '#f3f4f6', color: '#6b7280' };
              const isSelf = m._id === currentUser?._id;
              return (
                <div key={m._id} className={styles.card}>
                  <div className={styles.cardHead}>
                    <div
                      className={styles.avatar}
                      style={{ background: colors.color }}
                    >
                      {fmt.initials(m.name)}
                    </div>
                    <div className={styles.meta}>
                      <div className={styles.memberName}>{m.name} {isSelf && <span className={styles.selfTag}>You</span>}</div>
                      <div className={styles.memberEmail}>{m.email}</div>
                    </div>
                    <span
                      className={styles.activeTag}
                      style={{ color: m.isActive ? 'var(--color-success)' : 'var(--color-danger)' }}
                    >
                      ● {m.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div className={styles.cardBody}>
                    <RoleBadge role={m.role} />
                    {m.branch_id?.name && (
                      <span className={styles.branchTag}>📍 {m.branch_id.name}</span>
                    )}
                  </div>

                  <div className={styles.cardFoot}>
                    <span className={styles.joinDate}>Joined {fmt.date(m.createdAt)}</span>
                    {!isSelf && (
                      <div className={styles.cardActions}>
                        <button className={styles.editBtn} onClick={() => openEdit(m)}>Edit</button>
                        <button className={styles.removeBtn} onClick={() => setConfirmId(m._id)}>Remove</button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit modal */}
      <Modal open={showModal} onClose={closeModal} title={editingId ? 'Edit Member' : 'Add Team Member'} size="md">
        <form onSubmit={handleSubmit} className={styles.form}>
          <Input
            label="Full Name"
            value={form.name}
            onChange={set('name')}
            placeholder="e.g. Faarax Maxamed"
            required
          />

          <Input
            label="Email address"
            type="email"
            value={form.email}
            onChange={set('email')}
            placeholder="user@company.so"
            required
            disabled={!!editingId}
          />

          <div className={styles.field}>
            <label className={styles.label}>
              {editingId ? 'New Password (leave blank to keep)' : 'Password'}
            </label>
            <div className={styles.pwRow}>
              <input
                className={styles.input}
                type={showPw ? 'text' : 'password'}
                value={form.password}
                onChange={set('password')}
                placeholder="Min. 6 characters"
                required={!editingId}
                minLength={editingId ? undefined : 6}
              />
              <button type="button" className={styles.pwEye} onClick={() => setShowPw((v) => !v)}>
                {showPw ? '🙈' : '👁'}
              </button>
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Role</label>
            <select className={styles.select} value={form.role} onChange={set('role')}>
              {ASSIGNABLE_ROLES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
            <span className={styles.roleHint}>
              {form.role === ROLES.BRANCH_MANAGER    && 'Can manage a branch, view reports and team.'}
              {form.role === ROLES.SALES_OFFICER      && 'Can create sales and manage customers.'}
              {form.role === ROLES.INVENTORY_OFFICER  && 'Can manage products and stock levels.'}
              {form.role === ROLES.ACCOUNTANT         && 'Can view financial reports only.'}
            </span>
          </div>

          <div className={styles.modalFoot}>
            <Button type="button" variant="secondary" onClick={closeModal}>Cancel</Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Saving…' : editingId ? 'Save Changes' : 'Add Member'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!confirmId} onClose={() => setConfirmId(null)} title="Remove Member?" size="sm">
        <p style={{ color: 'var(--color-ink-3)', fontSize: 14, marginBottom: 20 }}>
          This will immediately revoke their access to the platform.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={() => setConfirmId(null)}>Cancel</Button>
          <Button
            variant="danger"
            disabled={deleteUser.isPending}
            onClick={() => deleteUser.mutate(confirmId, { onSuccess: () => setConfirmId(null) })}
          >
            {deleteUser.isPending ? 'Removing…' : 'Remove'}
          </Button>
        </div>
      </Modal>
    </>
  );
}
