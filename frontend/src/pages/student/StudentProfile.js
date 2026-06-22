import React, { useState, useEffect } from 'react';
import { StudentLayout } from '../../layouts/SidebarLayout';
import { PageHeader, Card, Input, Button, Alert, Spinner } from '../../components/common/UI';
import { studentUserAPI } from '../../services/api';

export default function StudentProfile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [pwdForm, setPwdForm] = useState({ oldPassword: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');
  const [tab, setTab] = useState('profile');

  useEffect(() => {
    studentUserAPI.getProfile().then(r => {
      const d = r.data.data;
      setProfile(d);
      setForm({ fullName: d.fullName || '', bio: d.bio || '', githubUrl: d.githubUrl || '', linkedinUrl: d.linkedinUrl || '' });
    }).finally(() => setLoading(false));
  }, []);

  const saveProfile = async () => {
    try {
      const r = await studentUserAPI.updateProfile(form);
      setProfile(r.data.data);
      setMsg('✅ Profile updated!');
      setTimeout(() => setMsg(''), 3000);
    } catch (e) { setMsg('⚠️ Update failed'); }
  };

  const changePassword = async () => {
    if (pwdForm.newPassword !== pwdForm.confirm) { setPwdMsg('⚠️ Passwords do not match'); return; }
    try {
      await studentUserAPI.changePassword({ oldPassword: pwdForm.oldPassword, newPassword: pwdForm.newPassword });
      setPwdMsg('✅ Password changed!');
      setPwdForm({ oldPassword: '', newPassword: '', confirm: '' });
      setTimeout(() => setPwdMsg(''), 3000);
    } catch (e) { setPwdMsg('⚠️ ' + (e.response?.data?.message || 'Failed')); }
  };

  if (loading) return <StudentLayout><Spinner /></StudentLayout>;

  const tabStyle = (t) => ({
    padding: '8px 20px', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600,
    borderRadius: 8, fontFamily: 'inherit', transition: '0.15s',
    background: tab === t ? 'rgba(108,99,255,0.15)' : 'none',
    color: tab === t ? '#6c63ff' : '#8892a4',
  });

  return (
    <StudentLayout>
      <PageHeader title="My Profile" subtitle="Manage your account settings" />
      <div style={{ maxWidth: 600 }}>
        <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: '#1e2535', borderRadius: 10, padding: 4, width: 'fit-content' }}>
          <button style={tabStyle('profile')} onClick={() => setTab('profile')}>Profile</button>
          <button style={tabStyle('password')} onClick={() => setTab('password')}>Security</button>
        </div>

        {tab === 'profile' && (
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'linear-gradient(135deg, #6c63ff, #9c4dcc)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: '#fff' }}>
                {profile?.fullName?.[0] || profile?.username?.[0]}
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 600, color: '#f0f4ff' }}>{profile?.fullName || profile?.username}</div>
                <div style={{ fontSize: 13, color: '#8892a4' }}>{profile?.email}</div>
                <div style={{ fontSize: 11, color: '#6c63ff', marginTop: 2 }}>STUDENT</div>
              </div>
            </div>
            {msg && <Alert type={msg.startsWith('✅') ? 'success' : 'warning'}>{msg}</Alert>}
            {[
              { label: 'Full Name', key: 'fullName', placeholder: 'Your full name' },
              { label: 'Bio', key: 'bio', placeholder: 'Tell us about yourself' },
              { label: 'GitHub URL', key: 'githubUrl', placeholder: 'https://github.com/username' },
              { label: 'LinkedIn URL', key: 'linkedinUrl', placeholder: 'https://linkedin.com/in/username' },
            ].map(f => (
              <Input key={f.key} label={f.label} value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} />
            ))}
            <Button onClick={saveProfile}>Save Changes</Button>
          </Card>
        )}

        {tab === 'password' && (
          <Card>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#f0f4ff', marginBottom: 20, fontFamily: "'Space Grotesk', sans-serif" }}>Change Password</h3>
            {pwdMsg && <Alert type={pwdMsg.startsWith('✅') ? 'success' : 'warning'}>{pwdMsg}</Alert>}
            <Input label="Current Password" type="password" value={pwdForm.oldPassword} onChange={e => setPwdForm(p => ({ ...p, oldPassword: e.target.value }))} placeholder="Current password" />
            <Input label="New Password" type="password" value={pwdForm.newPassword} onChange={e => setPwdForm(p => ({ ...p, newPassword: e.target.value }))} placeholder="New password (min 6 chars)" />
            <Input label="Confirm New Password" type="password" value={pwdForm.confirm} onChange={e => setPwdForm(p => ({ ...p, confirm: e.target.value }))} placeholder="Confirm new password" />
            <Button onClick={changePassword}>Update Password</Button>
          </Card>
        )}
      </div>
    </StudentLayout>
  );
}
