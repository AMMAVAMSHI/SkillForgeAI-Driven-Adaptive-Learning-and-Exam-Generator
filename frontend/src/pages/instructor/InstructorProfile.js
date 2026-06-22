import React, { useState, useEffect } from 'react';
import { InstructorLayout } from '../../layouts/SidebarLayout';
import { PageHeader, Card, Input, Button, Alert, Spinner } from '../../components/common/UI';
import { instructorUserAPI } from '../../services/api';
import { studentUserAPI } from '../../services/api';

export default function InstructorProfile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [pwdForm, setPwdForm] = useState({ oldPassword: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState('profile');

  useEffect(() => {
    instructorUserAPI.getProfile().then(r => {
      const d = r.data.data;
      setProfile(d);
      setForm({ fullName: d.fullName || '', bio: d.bio || '', githubUrl: d.githubUrl || '', linkedinUrl: d.linkedinUrl || '' });
    }).finally(() => setLoading(false));
  }, []);

  const save = async () => {
    try {
      await instructorUserAPI.updateProfile(form);
      setMsg('✅ Profile updated!');
      setTimeout(() => setMsg(''), 3000);
    } catch (e) { setMsg('⚠️ Update failed'); }
  };

  const changePwd = async () => {
    if (pwdForm.newPassword !== pwdForm.confirm) { setMsg('⚠️ Passwords do not match'); return; }
    try {
      await studentUserAPI.changePassword({ oldPassword: pwdForm.oldPassword, newPassword: pwdForm.newPassword });
      setMsg('✅ Password changed!');
      setPwdForm({ oldPassword: '', newPassword: '', confirm: '' });
      setTimeout(() => setMsg(''), 3000);
    } catch (e) { setMsg('⚠️ ' + (e.response?.data?.message || 'Failed')); }
  };

  if (loading) return <InstructorLayout><Spinner /></InstructorLayout>;

  const tabBtn = t => ({ padding: '8px 20px', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600, borderRadius: 8, fontFamily: 'inherit', background: tab === t ? 'rgba(108,99,255,0.15)' : 'none', color: tab === t ? '#6c63ff' : '#8892a4' });

  return (
    <InstructorLayout>
      <PageHeader title="My Profile" />
      <div style={{ maxWidth: 600 }}>
        <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: '#1e2535', borderRadius: 10, padding: 4, width: 'fit-content' }}>
          <button style={tabBtn('profile')} onClick={() => setTab('profile')}>Profile</button>
          <button style={tabBtn('password')} onClick={() => setTab('password')}>Security</button>
        </div>
        {msg && <Alert type={msg.startsWith('✅') ? 'success' : 'warning'}>{msg}</Alert>}
        {tab === 'profile' && (
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'linear-gradient(135deg, #6c63ff, #9c4dcc)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, color: '#fff', fontWeight: 700 }}>
                {profile?.fullName?.[0] || profile?.username?.[0]}
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 600, color: '#f0f4ff' }}>{profile?.fullName || profile?.username}</div>
                <div style={{ fontSize: 13, color: '#8892a4' }}>{profile?.email}</div>
                <div style={{ fontSize: 11, color: '#6c63ff', marginTop: 2 }}>INSTRUCTOR</div>
              </div>
            </div>
            {[{ label: 'Full Name', key: 'fullName', ph: 'Your full name' }, { label: 'Bio', key: 'bio', ph: 'Tell students about yourself' }, { label: 'GitHub URL', key: 'githubUrl', ph: 'https://github.com/...' }, { label: 'LinkedIn URL', key: 'linkedinUrl', ph: 'https://linkedin.com/in/...' }].map(f => (
              <Input key={f.key} label={f.label} value={form[f.key] || ''} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.ph} />
            ))}
            <Button onClick={save}>Save Changes</Button>
          </Card>
        )}
        {tab === 'password' && (
          <Card>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#f0f4ff', marginBottom: 20 }}>Change Password</h3>
            <Input label="Current Password" type="password" value={pwdForm.oldPassword} onChange={e => setPwdForm(p => ({ ...p, oldPassword: e.target.value }))} />
            <Input label="New Password" type="password" value={pwdForm.newPassword} onChange={e => setPwdForm(p => ({ ...p, newPassword: e.target.value }))} />
            <Input label="Confirm New Password" type="password" value={pwdForm.confirm} onChange={e => setPwdForm(p => ({ ...p, confirm: e.target.value }))} />
            <Button onClick={changePwd}>Update Password</Button>
          </Card>
        )}
      </div>
    </InstructorLayout>
  );
}
