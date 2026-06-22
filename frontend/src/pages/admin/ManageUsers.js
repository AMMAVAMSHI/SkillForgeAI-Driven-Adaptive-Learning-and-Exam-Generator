import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../layouts/SidebarLayout';
import { PageHeader, Card, Badge, Button, Spinner, EmptyState, Alert, Modal } from '../../components/common/UI';
import { adminAPI } from '../../services/api';

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  const load = () => adminAPI.getUsers().then(r => setUsers(r.data.data || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const toggleStatus = async (id) => {
    await adminAPI.toggleUser(id); load();
  };
  const handleDelete = async () => {
    await adminAPI.deleteUser(deleteId); setDeleteId(null); load();
    setMsg('✅ User deleted'); setTimeout(() => setMsg(''), 3000);
  };

  const filtered = users.filter(u => {
    const matchRole = filter === 'ALL' || u.role === filter;
    const matchSearch = !search || u.username?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()) || u.fullName?.toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  if (loading) return <AdminLayout><Spinner /></AdminLayout>;

  return (
    <AdminLayout>
      <PageHeader title="Manage Users" subtitle={`${users.length} total users`} />
      {msg && <Alert type="success">{msg}</Alert>}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search users..." style={{ flex: 1, minWidth: 200, padding: '10px 14px', background: '#1e2535', border: '1px solid #2a3349', borderRadius: 8, color: '#f0f4ff', fontSize: 14, outline: 'none' }} />
        {['ALL', 'STUDENT', 'INSTRUCTOR', 'ADMIN'].map(r => (
          <button key={r} onClick={() => setFilter(r)} style={{ padding: '8px 16px', border: 'none', borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, background: filter === r ? 'rgba(108,99,255,0.2)' : '#1e2535', color: filter === r ? '#6c63ff' : '#8892a4', border: '1px solid ' + (filter === r ? '#6c63ff' : '#2a3349') }}>
            {r}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? <EmptyState icon="👥" title="No users found" description="Try adjusting filters" /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.map(u => (
            <Card key={u.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg, #6c63ff, #9c4dcc)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 16 }}>
                  {u.fullName?.[0] || u.username?.[0]}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#f0f4ff' }}>{u.fullName || u.username}</div>
                  <div style={{ fontSize: 12, color: '#8892a4' }}>{u.email} · @{u.username}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <Badge variant={u.role === 'ADMIN' ? 'red' : u.role === 'INSTRUCTOR' ? 'blue' : 'purple'}>{u.role}</Badge>
                <Badge variant={u.isActive ? 'green' : 'red'}>{u.isActive ? 'Active' : 'Inactive'}</Badge>
                <Button size="sm" variant="secondary" onClick={() => toggleStatus(u.id)}>{u.isActive ? 'Deactivate' : 'Activate'}</Button>
                {u.role !== 'ADMIN' && <Button size="sm" variant="danger" onClick={() => setDeleteId(u.id)}>🗑</Button>}
              </div>
            </Card>
          ))}
        </div>
      )}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete User" width={400}>
        <p style={{ color: '#8892a4', marginBottom: 20 }}>Permanently delete this user? This cannot be undone.</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}>Delete User</Button>
        </div>
      </Modal>
    </AdminLayout>
  );
}
