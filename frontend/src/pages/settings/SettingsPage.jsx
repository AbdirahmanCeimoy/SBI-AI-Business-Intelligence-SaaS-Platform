import { useState } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { useUpdateProfile, useChangePassword } from '@/hooks/useAuth';
import Topbar from '@/components/layout/Topbar';
import Card, { CardHeader } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import styles from './SettingsPage.module.css';

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const [profileForm, setProfileForm] = useState({ name: user?.name ?? '', email: user?.email ?? '' });
  const [pwForm, setPwForm]           = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwError, setPwError]         = useState('');

  const updateProfile    = useUpdateProfile();
  const changePassword   = useChangePassword();

  const handleProfile = (e) => {
    e.preventDefault();
    updateProfile.mutate(profileForm);
  };

  const handlePw = (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) { setPwError('Passwords do not match'); return; }
    if (pwForm.newPassword.length < 8)         { setPwError('Minimum 8 characters'); return; }
    setPwError('');
    changePassword.mutate({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
  };

  return (
    <>
      <Topbar title="Settings" />
      <div className={styles.content}>
        <Card>
          <CardHeader title="Profile" />
          <form onSubmit={handleProfile} className={styles.form}>
            <Input label="Full Name" value={profileForm.name} onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))} required />
            <Input label="Email" type="email" value={profileForm.email} onChange={(e) => setProfileForm((f) => ({ ...f, email: e.target.value }))} required />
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
      </div>
    </>
  );
}
