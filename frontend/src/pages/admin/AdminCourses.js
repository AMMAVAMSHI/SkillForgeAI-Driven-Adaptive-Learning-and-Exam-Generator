import React, { useState, useEffect } from 'react';
import { AdminLayout } from '../../layouts/SidebarLayout';
import { PageHeader, Card, Badge, Spinner, EmptyState } from '../../components/common/UI';
import { adminAPI } from '../../services/api';

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { adminAPI.getCourses().then(r => setCourses(r.data.data || [])).finally(() => setLoading(false)); }, []);

  if (loading) return <AdminLayout><Spinner /></AdminLayout>;

  return (
    <AdminLayout>
      <PageHeader title="All Courses" subtitle={`${courses.length} courses on the platform`} />
      {courses.length === 0 ? (
        <EmptyState icon="📚" title="No courses yet" description="Instructors haven't created courses yet" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {courses.map(c => (
            <Card key={c.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
                  <Badge variant={c.isPublished ? 'green' : 'yellow'}>{c.isPublished ? 'Published' : 'Draft'}</Badge>
                  <Badge variant={c.difficultyLevel === 'BEGINNER' ? 'green' : c.difficultyLevel === 'ADVANCED' ? 'red' : 'yellow'}>{c.difficultyLevel}</Badge>
                  {c.category && <Badge variant="blue">{c.category}</Badge>}
                </div>
                <div style={{ fontSize: 15, fontWeight: 600, color: '#f0f4ff', marginBottom: 3, fontFamily: "'Space Grotesk', sans-serif" }}>{c.title}</div>
                <div style={{ fontSize: 12, color: '#8892a4', display: 'flex', gap: 16 }}>
                  <span>👤 {c.instructorName}</span>
                  <span>👥 {c.enrolledCount || 0} students</span>
                  <span>📦 {c.totalModules || 0} modules</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}
