import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const styles = {
  layout: { display: 'flex', minHeight: '100vh', background: '#0f1117' },
  sidebar: {
    width: 260, minHeight: '100vh', background: '#161b27',
    borderRight: '1px solid #2a3349', display: 'flex', flexDirection: 'column',
    position: 'fixed', top: 0, left: 0, zIndex: 100,
    fontFamily: "'Space Grotesk', sans-serif",
  },
  logo: {
    padding: '24px 20px 16px', borderBottom: '1px solid #2a3349',
    display: 'flex', alignItems: 'center', gap: 10,
  },
  logoIcon: {
    width: 36, height: 36, borderRadius: 10,
    background: 'linear-gradient(135deg, #6c63ff, #9c4dcc)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 18,
  },
  logoText: { fontSize: 18, fontWeight: 700, color: '#f0f4ff' },
  logoAccent: { color: '#6c63ff' },
  nav: { flex: 1, padding: '16px 12px', overflowY: 'auto' },
  section: { marginBottom: 24 },
  sectionLabel: {
    fontSize: 10, fontWeight: 600, color: '#4a5568', letterSpacing: '0.1em',
    textTransform: 'uppercase', padding: '0 8px', marginBottom: 6,
  },
  navItem: {
    display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
    borderRadius: 10, color: '#8892a4', fontSize: 14, fontWeight: 500,
    cursor: 'pointer', transition: 'all 0.15s ease', textDecoration: 'none',
    marginBottom: 2,
  },
  navItemActive: {
    background: 'rgba(108,99,255,0.15)', color: '#6c63ff',
  },
  navItemHover: { background: '#252d3d', color: '#f0f4ff' },
  navIcon: { fontSize: 16, width: 20, textAlign: 'center' },
  userSection: {
    padding: '16px 20px', borderTop: '1px solid #2a3349',
    display: 'flex', flexDirection: 'column', gap: 10,
  },
  userCard: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: {
    width: 36, height: 36, borderRadius: '50%',
    background: 'linear-gradient(135deg, #6c63ff, #9c4dcc)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#fff', fontWeight: 700, fontSize: 15,
  },
  userName: { fontSize: 14, fontWeight: 600, color: '#f0f4ff' },
  userRole: { fontSize: 11, color: '#6c63ff' },
  logoutBtn: {
    display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px',
    background: 'none', border: 'none', color: '#8892a4', fontSize: 13,
    cursor: 'pointer', borderRadius: 8, width: '100%', transition: '0.15s',
  },
  main: { marginLeft: 260, flex: 1, padding: '32px', minHeight: '100vh' },
};

const NavItem = ({ to, icon, label, active }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <Link
      to={to}
      style={{ ...styles.navItem, ...(active ? styles.navItemActive : {}), ...(hovered && !active ? styles.navItemHover : {}) }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span style={styles.navIcon}>{icon}</span>
      {label}
    </Link>
  );
};

const SidebarLayout = ({ children, navItems, sections }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [logoutHover, setLogoutHover] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div style={styles.layout}>
      <aside style={styles.sidebar}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>🔥</div>
          <span style={styles.logoText}>
            <span style={styles.logoAccent}>Skill</span>Forge
          </span>
        </div>
        <nav style={styles.nav}>
          {sections.map((section, si) => (
            <div key={si} style={styles.section}>
              {section.label && <div style={styles.sectionLabel}>{section.label}</div>}
              {section.items.map((item, ii) => (
                <NavItem
                  key={ii}
                  to={item.to}
                  icon={item.icon}
                  label={item.label}
                  active={location.pathname === item.to}
                />
              ))}
            </div>
          ))}
        </nav>
        <div style={styles.userSection}>
          <div style={styles.userCard}>
            <div style={styles.avatar}>{user?.fullName?.[0] || user?.username?.[0] || '?'}</div>
            <div>
              <div style={styles.userName}>{user?.fullName || user?.username}</div>
              <div style={styles.userRole}>{user?.role}</div>
            </div>
          </div>
          <button
            style={{ ...styles.logoutBtn, ...(logoutHover ? { color: '#ef4444', background: 'rgba(239,68,68,0.08)' } : {}) }}
            onMouseEnter={() => setLogoutHover(true)}
            onMouseLeave={() => setLogoutHover(false)}
            onClick={handleLogout}
          >
            🚪 Logout
          </button>
        </div>
      </aside>
      <main style={styles.main}>{children}</main>
    </div>
  );
};

export const StudentLayout = ({ children }) => (
  <SidebarLayout
    children={children}
    sections={[
      {
        label: 'Learn',
        items: [
          { to: '/student/dashboard', icon: '🏠', label: 'Dashboard' },
          { to: '/student/courses', icon: '📚', label: 'Browse Courses' },
          { to: '/student/my-courses', icon: '🎒', label: 'My Courses' },
          { to: '/student/quizzes', icon: '📝', label: 'My Quizzes' },
        ],
      },
      {
        label: 'Progress',
        items: [
          { to: '/student/analytics', icon: '📊', label: 'Analytics' },
          { to: '/student/profile', icon: '👤', label: 'Profile' },
        ],
      },
    ]}
  />
);

export const InstructorLayout = ({ children }) => (
  <SidebarLayout
    children={children}
    sections={[
      {
        label: 'Manage',
        items: [
          { to: '/instructor/dashboard', icon: '🏠', label: 'Dashboard' },
          { to: '/instructor/courses', icon: '📘', label: 'My Courses' },
          { to: '/instructor/quizzes', icon: '📝', label: 'Quizzes' },
          { to: '/instructor/quizzes/generate-ai', icon: '🤖', label: 'AI Quiz Generator' },
        ],
      },
      {
        label: 'Insights',
        items: [
          { to: '/instructor/analytics', icon: '📊', label: 'Analytics' },
          { to: '/instructor/profile', icon: '👤', label: 'Profile' },
        ],
      },
    ]}
  />
);

export const AdminLayout = ({ children }) => (
  <SidebarLayout
    children={children}
    sections={[
      {
        label: 'Admin',
        items: [
          { to: '/admin/dashboard', icon: '🏠', label: 'Dashboard' },
          { to: '/admin/users', icon: '👥', label: 'Manage Users' },
          { to: '/admin/courses', icon: '📚', label: 'All Courses' },
        ],
      },
    ]}
  />
);

export default SidebarLayout;
