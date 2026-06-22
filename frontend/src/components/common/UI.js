import React from 'react';

// ===== CARD =====
export const Card = ({ children, style = {}, onClick }) => (
  <div onClick={onClick} style={{
    background: '#1e2535', border: '1px solid #2a3349', borderRadius: 12,
    padding: 24, transition: '0.2s ease',
    ...(onClick ? { cursor: 'pointer' } : {}),
    ...style
  }}>{children}</div>
);

// ===== BUTTON =====
export const Button = ({ children, onClick, variant = 'primary', size = 'md', disabled = false, style = {}, type = 'button' }) => {
  const base = {
    border: 'none', borderRadius: 8, fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
    transition: '0.15s ease', fontFamily: 'inherit', display: 'inline-flex', alignItems: 'center', gap: 6,
    opacity: disabled ? 0.5 : 1,
  };
  const sizes = { sm: { padding: '6px 14px', fontSize: 12 }, md: { padding: '10px 20px', fontSize: 14 }, lg: { padding: '12px 28px', fontSize: 16 } };
  const variants = {
    primary: { background: '#6c63ff', color: '#fff' },
    secondary: { background: '#252d3d', color: '#f0f4ff', border: '1px solid #3a4460' },
    danger: { background: '#ef4444', color: '#fff' },
    success: { background: '#22c55e', color: '#fff' },
    ghost: { background: 'none', color: '#8892a4', border: '1px solid #2a3349' },
  };
  return (
    <button type={type} onClick={!disabled ? onClick : undefined} style={{ ...base, ...sizes[size], ...variants[variant], ...style }}>
      {children}
    </button>
  );
};

// ===== INPUT =====
export const Input = ({ label, value, onChange, placeholder, type = 'text', required, style = {} }) => (
  <div style={{ marginBottom: 16 }}>
    {label && <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 500, color: '#8892a4' }}>{label}</label>}
    <input
      type={type} value={value} onChange={onChange} placeholder={placeholder} required={required}
      style={{
        width: '100%', padding: '10px 14px', background: '#252d3d', border: '1px solid #3a4460',
        borderRadius: 8, color: '#f0f4ff', fontSize: 14, outline: 'none',
        transition: '0.15s', ...style
      }}
      onFocus={e => e.target.style.borderColor = '#6c63ff'}
      onBlur={e => e.target.style.borderColor = '#3a4460'}
    />
  </div>
);

// ===== SELECT =====
export const Select = ({ label, value, onChange, options, style = {} }) => (
  <div style={{ marginBottom: 16 }}>
    {label && <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 500, color: '#8892a4' }}>{label}</label>}
    <select value={value} onChange={onChange} style={{
      width: '100%', padding: '10px 14px', background: '#252d3d', border: '1px solid #3a4460',
      borderRadius: 8, color: '#f0f4ff', fontSize: 14, outline: 'none', ...style
    }}>
      {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
    </select>
  </div>
);

// ===== TEXTAREA =====
export const Textarea = ({ label, value, onChange, placeholder, rows = 3, style = {} }) => (
  <div style={{ marginBottom: 16 }}>
    {label && <label style={{ display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 500, color: '#8892a4' }}>{label}</label>}
    <textarea
      value={value} onChange={onChange} placeholder={placeholder} rows={rows}
      style={{
        width: '100%', padding: '10px 14px', background: '#252d3d', border: '1px solid #3a4460',
        borderRadius: 8, color: '#f0f4ff', fontSize: 14, outline: 'none', resize: 'vertical', ...style
      }}
      onFocus={e => e.target.style.borderColor = '#6c63ff'}
      onBlur={e => e.target.style.borderColor = '#3a4460'}
    />
  </div>
);

// ===== BADGE =====
export const Badge = ({ children, variant = 'default' }) => {
  const colors = {
    default: { bg: '#252d3d', color: '#8892a4' },
    purple: { bg: 'rgba(108,99,255,0.15)', color: '#6c63ff' },
    green: { bg: 'rgba(34,197,94,0.12)', color: '#22c55e' },
    red: { bg: 'rgba(239,68,68,0.12)', color: '#ef4444' },
    yellow: { bg: 'rgba(245,158,11,0.12)', color: '#f59e0b' },
    blue: { bg: 'rgba(59,130,246,0.12)', color: '#3b82f6' },
  };
  const c = colors[variant] || colors.default;
  return (
    <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, background: c.bg, color: c.color }}>
      {children}
    </span>
  );
};

// ===== STAT CARD =====
export const StatCard = ({ icon, label, value, change, color = '#6c63ff' }) => (
  <Card>
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
      <div>
        <div style={{ fontSize: 12, color: '#8892a4', marginBottom: 8 }}>{label}</div>
        <div style={{ fontSize: 28, fontWeight: 700, color: '#f0f4ff', fontFamily: "'Space Grotesk', sans-serif" }}>{value}</div>
        {change && <div style={{ fontSize: 11, color: '#22c55e', marginTop: 4 }}>{change}</div>}
      </div>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
        {icon}
      </div>
    </div>
  </Card>
);

// ===== PROGRESS BAR =====
export const ProgressBar = ({ value, max = 100, label, color = '#6c63ff' }) => {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div>
      {label && (
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12 }}>
          <span style={{ color: '#8892a4' }}>{label}</span>
          <span style={{ color: '#f0f4ff', fontWeight: 600 }}>{pct}%</span>
        </div>
      )}
      <div style={{ height: 6, background: '#2a3349', borderRadius: 3, overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 3, transition: 'width 0.5s ease' }} />
      </div>
    </div>
  );
};

// ===== MODAL =====
export const Modal = ({ isOpen, onClose, title, children, width = 540 }) => {
  if (!isOpen) return null;
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20,
    }} onClick={onClose}>
      <div style={{ background: '#1e2535', borderRadius: 16, border: '1px solid #2a3349', width: '100%', maxWidth: width, maxHeight: '90vh', overflow: 'auto' }}
        onClick={e => e.stopPropagation()}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #2a3349', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ margin: 0, fontSize: 16, fontFamily: "'Space Grotesk', sans-serif", color: '#f0f4ff' }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#8892a4', cursor: 'pointer', fontSize: 20, lineHeight: 1 }}>×</button>
        </div>
        <div style={{ padding: 24 }}>{children}</div>
      </div>
    </div>
  );
};

// ===== PAGE HEADER =====
export const PageHeader = ({ title, subtitle, action }) => (
  <div style={{ marginBottom: 28, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, color: '#f0f4ff', margin: '0 0 4px', fontFamily: "'Space Grotesk', sans-serif" }}>{title}</h1>
      {subtitle && <p style={{ color: '#8892a4', fontSize: 14, margin: 0 }}>{subtitle}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
);

// ===== EMPTY STATE =====
export const EmptyState = ({ icon = '📭', title, description, action }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 32px', textAlign: 'center' }}>
    <div style={{ fontSize: 56, marginBottom: 16 }}>{icon}</div>
    <h3 style={{ color: '#f0f4ff', fontSize: 18, marginBottom: 8, fontFamily: "'Space Grotesk', sans-serif" }}>{title}</h3>
    <p style={{ color: '#8892a4', fontSize: 14, marginBottom: 20, maxWidth: 360 }}>{description}</p>
    {action}
  </div>
);

// ===== LOADING SPINNER =====
export const Spinner = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 48 }}>
    <div style={{
      width: 36, height: 36, borderRadius: '50%',
      border: '3px solid #2a3349', borderTopColor: '#6c63ff',
      animation: 'spin 0.8s linear infinite',
    }} />
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
  </div>
);

// ===== ALERT =====
export const Alert = ({ type = 'info', children }) => {
  const colors = { info: '#3b82f6', success: '#22c55e', error: '#ef4444', warning: '#f59e0b' };
  const color = colors[type];
  return (
    <div style={{ padding: '12px 16px', borderRadius: 8, background: `${color}15`, border: `1px solid ${color}30`, color: color, fontSize: 13, marginBottom: 16 }}>
      {children}
    </div>
  );
};

// ===== COURSE CARD =====
export const CourseCard = ({ course, onClick, enrolled }) => (
  <Card onClick={onClick} style={{ cursor: 'pointer', transition: '0.2s ease' }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = '#6c63ff'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = '#2a3349'; e.currentTarget.style.transform = 'none'; }}>
    <div style={{ height: 120, background: 'linear-gradient(135deg, #6c63ff22, #9c4dcc22)', borderRadius: 8, marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40 }}>
      📚
    </div>
    <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
      <Badge variant={course.difficultyLevel === 'BEGINNER' ? 'green' : course.difficultyLevel === 'ADVANCED' ? 'red' : 'yellow'}>
        {course.difficultyLevel}
      </Badge>
      {course.category && <Badge variant="blue">{course.category}</Badge>}
    </div>
    <h3 style={{ fontSize: 15, fontWeight: 600, color: '#f0f4ff', marginBottom: 6, fontFamily: "'Space Grotesk', sans-serif" }}>{course.title}</h3>
    <p style={{ fontSize: 12, color: '#8892a4', marginBottom: 12, lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
      {course.description}
    </p>
    <div style={{ fontSize: 12, color: '#4a5568', display: 'flex', justifyContent: 'space-between' }}>
      <span>👤 {course.instructorName}</span>
      <span>📦 {course.totalModules || 0} modules</span>
    </div>
    {enrolled && course.progressPercentage !== undefined && (
      <div style={{ marginTop: 12 }}>
        <ProgressBar value={course.progressPercentage} label="Progress" />
      </div>
    )}
  </Card>
);
