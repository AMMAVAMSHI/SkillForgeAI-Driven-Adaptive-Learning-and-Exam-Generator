import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const styles = {
  page: { minHeight: '100vh', background: '#0f1117', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 },
  container: { width: '100%', maxWidth: 420 },
  logo: { textAlign: 'center', marginBottom: 32 },
  logoIcon: { fontSize: 40, marginBottom: 8 },
  logoText: { fontSize: 28, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", color: '#f0f4ff' },
  logoAccent: { color: '#6c63ff' },
  subtitle: { color: '#8892a4', fontSize: 14, marginTop: 4 },
  card: { background: '#1e2535', border: '1px solid #2a3349', borderRadius: 16, padding: 32 },
  title: { fontSize: 20, fontWeight: 700, color: '#f0f4ff', marginBottom: 6, fontFamily: "'Space Grotesk', sans-serif" },
  desc: { fontSize: 14, color: '#8892a4', marginBottom: 24 },
  formGroup: { marginBottom: 16 },
  label: { display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 500, color: '#8892a4' },
  input: {
    width: '100%', padding: '11px 14px', background: '#252d3d', border: '1px solid #3a4460',
    borderRadius: 8, color: '#f0f4ff', fontSize: 14, outline: 'none', boxSizing: 'border-box',
  },
  btn: {
    width: '100%', padding: '12px', background: '#6c63ff', color: '#fff', border: 'none',
    borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer', marginTop: 8,
    fontFamily: 'inherit', transition: '0.15s',
  },
  footer: { textAlign: 'center', marginTop: 20, fontSize: 13, color: '#8892a4' },
  link: { color: '#6c63ff', textDecoration: 'none', fontWeight: 600 },
  error: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', borderRadius: 8, padding: '10px 14px', fontSize: 13, marginBottom: 16 },
  demoSection: { marginTop: 20, padding: 16, background: '#252d3d', borderRadius: 10, border: '1px solid #3a4460' },
  demoTitle: { fontSize: 12, color: '#8892a4', marginBottom: 10, fontWeight: 600 },
  demoBtn: {
    padding: '6px 12px', background: '#2a3349', border: '1px solid #3a4460',
    borderRadius: 6, color: '#8892a4', fontSize: 11, cursor: 'pointer', marginRight: 6, marginBottom: 6, fontFamily: 'inherit',
  },
};

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await authAPI.login(form);
      login(res.data.data);
      const role = res.data.data.role;
      if (role === 'STUDENT') navigate('/student/dashboard');
      else if (role === 'INSTRUCTOR') navigate('/instructor/dashboard');
      else navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  const fillDemo = (u, p) => setForm({ username: u, password: p });

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>🔥</div>
          <div style={styles.logoText}><span style={styles.logoAccent}>Skill</span>Forge</div>
          <div style={styles.subtitle}>AI-Driven Adaptive Learning Platform</div>
        </div>
        <div style={styles.card}>
          <div style={styles.title}>Welcome back</div>
          <div style={styles.desc}>Sign in to continue learning</div>
          {error && <div style={styles.error}>⚠️ {error}</div>}
          <form onSubmit={handleSubmit}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Username</label>
              <input style={styles.input} value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
                placeholder="Enter your username" required
                onFocus={e => e.target.style.borderColor = '#6c63ff'}
                onBlur={e => e.target.style.borderColor = '#3a4460'} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Password</label>
              <input style={styles.input} type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                placeholder="Enter your password" required
                onFocus={e => e.target.style.borderColor = '#6c63ff'}
                onBlur={e => e.target.style.borderColor = '#3a4460'} />
            </div>
            <button type="submit" style={styles.btn} disabled={loading}
              onMouseEnter={e => e.target.style.background = '#5a52e8'}
              onMouseLeave={e => e.target.style.background = '#6c63ff'}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <div style={styles.demoSection}>
            <div style={styles.demoTitle}>🧪 Quick Demo Access</div>
            <button style={styles.demoBtn} onClick={() => fillDemo('student1', 'password')}>Student</button>
            <button style={styles.demoBtn} onClick={() => fillDemo('instructor1', 'password')}>Instructor</button>
            <button style={styles.demoBtn} onClick={() => fillDemo('admin', 'password')}>Admin</button>
            <div style={{ fontSize: 10, color: '#4a5568', marginTop: 4 }}>Note: Default password in schema.sql is hashed. Update as needed.</div>
          </div>
        </div>
        <div style={styles.footer}>
          Don't have an account? <Link to="/register" style={styles.link}>Sign up</Link>
        </div>
      </div>
    </div>
  );
}
