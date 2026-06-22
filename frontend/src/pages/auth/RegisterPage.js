import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '', fullName: '', role: 'STUDENT' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const s = {
    page: { minHeight: '100vh', background: '#0f1117', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 },
    container: { width: '100%', maxWidth: 440 },
    logo: { textAlign: 'center', marginBottom: 28 },
    logoText: { fontSize: 26, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", color: '#f0f4ff' },
    accent: { color: '#6c63ff' },
    card: { background: '#1e2535', border: '1px solid #2a3349', borderRadius: 16, padding: 32 },
    title: { fontSize: 20, fontWeight: 700, color: '#f0f4ff', marginBottom: 6, fontFamily: "'Space Grotesk', sans-serif" },
    desc: { fontSize: 14, color: '#8892a4', marginBottom: 24 },
    label: { display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 500, color: '#8892a4' },
    input: { width: '100%', padding: '11px 14px', background: '#252d3d', border: '1px solid #3a4460', borderRadius: 8, color: '#f0f4ff', fontSize: 14, outline: 'none', boxSizing: 'border-box', marginBottom: 16 },
    roleRow: { display: 'flex', gap: 10, marginBottom: 16 },
    roleBtn: (active) => ({ flex: 1, padding: '10px', border: `1px solid ${active ? '#6c63ff' : '#3a4460'}`, borderRadius: 8, background: active ? 'rgba(108,99,255,0.15)' : '#252d3d', color: active ? '#6c63ff' : '#8892a4', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit', transition: '0.15s' }),
    btn: { width: '100%', padding: '12px', background: '#6c63ff', color: '#fff', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' },
    error: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444', borderRadius: 8, padding: '10px 14px', fontSize: 13, marginBottom: 16 },
    footer: { textAlign: 'center', marginTop: 20, fontSize: 13, color: '#8892a4' },
    link: { color: '#6c63ff', textDecoration: 'none', fontWeight: 600 },
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await authAPI.register(form);
      login(res.data.data);
      navigate(form.role === 'INSTRUCTOR' ? '/instructor/dashboard' : '/student/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  return (
    <div style={s.page}>
      <div style={s.container}>
        <div style={s.logo}>
          <div style={{ fontSize: 36 }}>🔥</div>
          <div style={s.logoText}><span style={s.accent}>Skill</span>Forge</div>
          <div style={{ color: '#8892a4', fontSize: 13, marginTop: 4 }}>Create your account</div>
        </div>
        <div style={s.card}>
          <div style={s.title}>Join SkillForge</div>
          <div style={s.desc}>Start your adaptive learning journey today</div>
          {error && <div style={s.error}>⚠️ {error}</div>}
          <form onSubmit={handleSubmit}>
            <label style={s.label}>I am a</label>
            <div style={s.roleRow}>
              <button type="button" style={s.roleBtn(form.role === 'STUDENT')} onClick={() => setForm(p => ({ ...p, role: 'STUDENT' }))}>🎓 Student</button>
              <button type="button" style={s.roleBtn(form.role === 'INSTRUCTOR')} onClick={() => setForm(p => ({ ...p, role: 'INSTRUCTOR' }))}>👨‍🏫 Instructor</button>
            </div>
            <label style={s.label}>Full Name</label>
            <input style={s.input} value={form.fullName} onChange={set('fullName')} placeholder="Your full name" required
              onFocus={e => e.target.style.borderColor = '#6c63ff'} onBlur={e => e.target.style.borderColor = '#3a4460'} />
            <label style={s.label}>Username</label>
            <input style={s.input} value={form.username} onChange={set('username')} placeholder="Choose a username" required
              onFocus={e => e.target.style.borderColor = '#6c63ff'} onBlur={e => e.target.style.borderColor = '#3a4460'} />
            <label style={s.label}>Email</label>
            <input style={s.input} type="email" value={form.email} onChange={set('email')} placeholder="your@email.com" required
              onFocus={e => e.target.style.borderColor = '#6c63ff'} onBlur={e => e.target.style.borderColor = '#3a4460'} />
            <label style={s.label}>Password</label>
            <input style={s.input} type="password" value={form.password} onChange={set('password')} placeholder="Minimum 6 characters" required minLength={6}
              onFocus={e => e.target.style.borderColor = '#6c63ff'} onBlur={e => e.target.style.borderColor = '#3a4460'} />
            <button type="submit" style={s.btn} disabled={loading}>{loading ? 'Creating account...' : 'Create Account'}</button>
          </form>
        </div>
        <div style={s.footer}>Already have an account? <Link to="/login" style={s.link}>Sign in</Link></div>
      </div>
    </div>
  );
}
