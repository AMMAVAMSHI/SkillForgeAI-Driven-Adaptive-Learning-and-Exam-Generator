import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { InstructorLayout } from '../../layouts/SidebarLayout';
import { PageHeader, Card, Badge, Button, Spinner, EmptyState, Modal, Alert } from '../../components/common/UI';
import { instructorCourseAPI } from '../../services/api';

export default function ManageCourses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => instructorCourseAPI.getAll().then(r => setCourses(r.data.data || [])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleDelete = async () => {
    try {
      await instructorCourseAPI.delete(deleteId);
      setDeleteId(null);
      setMsg('✅ Course deleted');
      load();
      setTimeout(() => setMsg(''), 3000);
    } catch (e) { setMsg('⚠️ Delete failed'); }
  };

  if (loading) return <InstructorLayout><Spinner /></InstructorLayout>;

  return (
    <InstructorLayout>
      <PageHeader title="My Courses" subtitle={`${courses.length} courses`} action={<Button onClick={() => navigate('/instructor/courses/new')}>+ New Course</Button>} />
      {msg && <Alert type={msg.startsWith('✅') ? 'success' : 'error'}>{msg}</Alert>}

      {courses.length === 0 ? (
        <EmptyState icon="📘" title="No courses yet" description="Create your first course to get started" action={<Button onClick={() => navigate('/instructor/courses/new')}>+ Create Course</Button>} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {courses.map(c => (
            <Card key={c.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                  <Badge variant={c.isPublished ? 'green' : 'yellow'}>{c.isPublished ? 'Published' : 'Draft'}</Badge>
                  <Badge variant={c.difficultyLevel === 'BEGINNER' ? 'green' : c.difficultyLevel === 'ADVANCED' ? 'red' : 'yellow'}>{c.difficultyLevel}</Badge>
                  {c.category && <Badge variant="blue">{c.category}</Badge>}
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: '#f0f4ff', marginBottom: 4, fontFamily: "'Space Grotesk', sans-serif" }}>{c.title}</h3>
                <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#8892a4' }}>
                  <span>📦 {c.totalModules || 0} modules</span>
                  <span>👥 {c.enrolledCount || 0} students</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Button size="sm" variant="secondary" onClick={() => navigate(`/instructor/courses/${c.id}/edit`)}>✏️ Edit</Button>
                <Button size="sm" variant="danger" onClick={() => setDeleteId(c.id)}>🗑</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Course" width={400}>
        <p style={{ color: '#8892a4', marginBottom: 20 }}>Are you sure you want to delete this course? This cannot be undone.</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete}>Delete</Button>
        </div>
      </Modal>
    </InstructorLayout>
  );
}
