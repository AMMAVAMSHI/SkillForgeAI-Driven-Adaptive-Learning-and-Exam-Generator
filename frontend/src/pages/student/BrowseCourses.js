import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { StudentLayout } from '../../layouts/SidebarLayout';
import { PageHeader, CourseCard, Spinner, EmptyState, Input, Select, Alert } from '../../components/common/UI';
import { studentCourseAPI } from '../../services/api';

export default function BrowseCourses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    studentCourseAPI.getAll().then(r => setCourses(r.data.data || [])).finally(() => setLoading(false));
  }, []);

  const handleEnroll = async (e, courseId) => {
    e.stopPropagation();
    try {
      await studentCourseAPI.enroll(courseId);
      setMsg('✅ Successfully enrolled!');
      const r = await studentCourseAPI.getAll();
      setCourses(r.data.data || []);
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      setMsg('⚠️ ' + (err.response?.data?.message || 'Already enrolled or error'));
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const filtered = courses.filter(c => {
    const matchSearch = !search || c.title?.toLowerCase().includes(search.toLowerCase()) || c.description?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'ALL' || c.difficultyLevel === filter;
    return matchSearch && matchFilter;
  });

  if (loading) return <StudentLayout><Spinner /></StudentLayout>;

  return (
    <StudentLayout>
      <PageHeader title="Browse Courses" subtitle="Discover courses to expand your skills" />
      {msg && <Alert type={msg.startsWith('✅') ? 'success' : 'warning'}>{msg}</Alert>}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search courses..."
          style={{ flex: 1, minWidth: 240, padding: '10px 14px', background: '#1e2535', border: '1px solid #2a3349', borderRadius: 8, color: '#f0f4ff', fontSize: 14, outline: 'none' }}
          onFocus={e => e.target.style.borderColor = '#6c63ff'} onBlur={e => e.target.style.borderColor = '#2a3349'} />
        <select value={filter} onChange={e => setFilter(e.target.value)} style={{ padding: '10px 14px', background: '#1e2535', border: '1px solid #2a3349', borderRadius: 8, color: '#f0f4ff', fontSize: 14, outline: 'none' }}>
          <option value="ALL">All Levels</option>
          <option value="BEGINNER">Beginner</option>
          <option value="INTERMEDIATE">Intermediate</option>
          <option value="ADVANCED">Advanced</option>
        </select>
      </div>
      <div style={{ marginBottom: 12, fontSize: 13, color: '#8892a4' }}>{filtered.length} course{filtered.length !== 1 ? 's' : ''} found</div>
      {filtered.length === 0 ? (
        <EmptyState icon="🔍" title="No courses found" description="Try adjusting your search or filters" />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {filtered.map(course => (
            <div key={course.id} style={{ position: 'relative' }}>
              <CourseCard course={course} onClick={() => navigate(`/student/courses/${course.id}`)} />
              <div style={{ padding: '0 0 16px', marginTop: -8 }}>
                <button onClick={(e) => handleEnroll(e, course.id)} style={{
                  width: '100%', padding: '9px', background: course.progressPercentage !== undefined ? '#252d3d' : '#6c63ff',
                  color: course.progressPercentage !== undefined ? '#8892a4' : '#fff', border: 'none', borderRadius: '0 0 12px 12px',
                  fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                }}>
                  {course.progressPercentage !== undefined ? '✅ Enrolled' : 'Enroll Now'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </StudentLayout>
  );
}
