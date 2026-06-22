import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../../layouts/SidebarLayout';
import { StatCard, Card, Button, Spinner } from '../../components/common/UI';
import { adminAPI } from '../../services/api';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { adminAPI.getAnalytics().then(r => setAnalytics(r.data.data)).finally(() => setLoading(false)); }, []);

  if (loading) return <AdminLayout><Spinner /></AdminLayout>;

  return (
    <AdminLayout>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#f0f4ff', fontFamily: "'Space Grotesk', sans-serif", marginBottom: 4 }}>Admin Dashboard 🛡️</h1>
        <p style={{ color: '#8892a4', fontSize: 14 }}>Platform overview and management</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard icon="👥" label="Total Users" value={analytics?.totalUsers || 0} color="#6c63ff" />
        <StatCard icon="🎓" label="Students" value={analytics?.totalStudents || 0} color="#22c55e" />
        <StatCard icon="👨‍🏫" label="Instructors" value={analytics?.totalInstructors || 0} color="#3b82f6" />
        <StatCard icon="📚" label="Courses" value={analytics?.totalCourses || 0} color="#f59e0b" />
        <StatCard icon="📝" label="Quizzes" value={analytics?.totalQuizzes || 0} color="#ec4899" />
        <StatCard icon="🔁" label="Attempts" value={analytics?.totalAttempts || 0} color="#8b5cf6" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        {[{ icon: '👥', title: 'Manage Users', desc: 'View, activate or remove users', path: '/admin/users', color: '#6c63ff' }, { icon: '📚', title: 'All Courses', desc: 'Browse all platform courses', path: '/admin/courses', color: '#22c55e' }].map(a => (
          <Card key={a.path} onClick={() => navigate(a.path)} style={{ cursor: 'pointer' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = a.color; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#2a3349'; e.currentTarget.style.transform = 'none'; }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>{a.icon}</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#f0f4ff', marginBottom: 4, fontFamily: "'Space Grotesk', sans-serif" }}>{a.title}</div>
            <div style={{ fontSize: 13, color: '#8892a4' }}>{a.desc}</div>
          </Card>
        ))}
      </div>
    </AdminLayout>
  );
}
