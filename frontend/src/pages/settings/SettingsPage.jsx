import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { useUpdateProfile, useChangePassword } from '@/hooks/useAuth';
import { useCompany, useUpdateCompany } from '@/hooks/useCompany';
import Topbar from '@/components/layout/Topbar';
import Card, { CardHeader } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import styles from './SettingsPage.module.css';

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const isOwner = user?.role === 'company_owner';

  const [tab, setTab] = useState('profile');
  const [profileForm, setProfileForm] = useState({ name: user?.name ?? '' });
  const [pwForm, setPwForm]           = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwError, setPwError]         = useState('');
  const [companyForm, setCompanyForm] = useState({ name: '', email: '', phone: '', address: '' });

  const updateProfile    = useUpdateProfile();
  const changePassword   = useChangePassword();
  const { data: company } = useCompany();
  const updateCompany     = useUpdateCompany();

  useEffect(() => {
    if (company) {
      setCompanyForm({
        name: company.name ?? '', email: company.email ?? '',
        phone: company.phone ?? '', address: company.address ?? '',
      });
    }
  }, [company]);

  const handleProfile = (e) => {
    e.preventDefault();
    updateProfile.mutate(profileForm);
  };

  const handlePw = (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) { setPwError('Passwords do not match'); return; }
    if (pwForm.newPassword.length < 8)         { setPwError('Minimum 8 characters'); return; }
    setPwError('');
    changePassword.mutate(
      { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword },
      { onSuccess: () => setPwForm({ currentPassword: '', newPassword: '', confirm: '' }) },
    );
  };

  const handleCompany = (e) => {
    e.preventDefault();
    updateCompany.mutate(companyForm);
  };

  return (
    <>
      <Topbar title="Settings" />
      <div className={styles.content}>
        <div className={styles.tabs}>
          <button className={[styles.tab, tab === 'profile' ? styles.tabActive : ''].join(' ')} onClick={() => setTab('profile')}>
            Profile
          </button>
          {isOwner && (
            <button className={[styles.tab, tab === 'company' ? styles.tabActive : ''].join(' ')} onClick={() => setTab('company')}>
              Company
            </button>
          )}
        </div>

        {tab === 'profile' && (
          <>
            <Card>
              <CardHeader title="Profile" />
              <form onSubmit={handleProfile} className={styles.form}>
                <Input label="Full Name" value={profileForm.name} onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))} required />
                <Input label="Email" type="email" value={user?.email ?? ''} disabled />
                <span className={styles.hint}>Contact support to change your email address.</span>
                <Button type="submit" loading={updateProfile.isPending}>Save Profile</Button>
              </form>
            </Card>

            <Card>
              <CardHeader title="Change Password" />
              <form onSubmit={handlePw} className={styles.form}>
                <Input label="Current Password" type="password" value={pwForm.currentPassword} onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))} required />
                <Input label="New Password" type="password" value={pwForm.newPassword} onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))} required />
                <Input label="Confirm New Password" type="password" value={pwForm.confirm} onChange={(e) => setPwForm((f) => ({ ...f, confirm: e.target.value }))} error={pwError} required />
                <Button type="submit" loading={changePassword.isPending}>Update Password</Button>
              </form>
            </Card>
          </>
        )}

        {tab === 'company' && isOwner && (
          <Card>
            <CardHeader title="Company Information" />
            <form onSubmit={handleCompany} className={styles.form}>
              <Input label="Company Name" value={companyForm.name} onChange={(e) => setCompanyForm((f) => ({ ...f, name: e.target.value }))} required />
              <Input label="Company Email" type="email" value={companyForm.email} onChange={(e) => setCompanyForm((f) => ({ ...f, email: e.target.value }))} />
              <Input label="Phone" value={companyForm.phone} onChange={(e) => setCompanyForm((f) => ({ ...f, phone: e.target.value }))} />
              <Input label="Address" value={companyForm.address} onChange={(e) => setCompanyForm((f) => ({ ...f, address: e.target.value }))} />
              <Button type="submit" loading={updateCompany.isPending}>Save Company Info</Button>
            </form>

            <div className={styles.planBox}>
              <div>
                <div className={styles.planLabel}>Current Plan</div>
                <div className={styles.planValue}>{company?.subscription?.plan ?? 'free'}</div>
              </div>
              <span className={styles.planBadge}>{company?.subscription?.status ?? 'active'}</span>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
