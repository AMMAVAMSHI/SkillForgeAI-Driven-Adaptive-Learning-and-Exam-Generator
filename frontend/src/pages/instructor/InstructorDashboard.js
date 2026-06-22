import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { InstructorLayout } from '../../layouts/SidebarLayout';
import { StatCard, Card, Button, Badge, Spinner, EmptyState } from '../../components/common/UI';
import { instructorCourseAPI, instructorQuizAPI, instructorUserAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function InstructorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({ courses: [], quizzes: [], analytics: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      instructorCourseAPI.getAll(),
      instructorQuizAPI.getAll(),
      instructorUserAPI.getAnalytics(),
    ]).then(([cr, qr, ar]) => setData({ courses: cr.data.data || [], quizzes: qr.data.data || [], analytics: ar.data.data || {} }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <InstructorLayout><Spinner /></InstructorLayout>;
  const { courses, quizzes, analytics } = data;

  return (
    <InstructorLayout>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#f0f4ff', fontFamily: "'Space Grotesk', sans-serif", marginBottom: 4 }}>
          Instructor Dashboard 👨‍🏫
        </h1>
        <p style={{ color: '#8892a4', fontSize: 14 }}>Welcome back, {user?.fullName?.split(' ')[0] || user?.username}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard icon="📘" label="Total Courses" value={analytics?.totalCourses || 0} color="#6c63ff" />
        <StatCard icon="✅" label="Published" value={analytics?.publishedCourses || 0} color="#22c55e" />
        <StatCard icon="👥" label="Total Students" value={analytics?.totalStudents || 0} color="#3b82f6" />
        <StatCard icon="📝" label="Total Quizzes" value={analytics?.totalQuizzes || 0} color="#f59e0b" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#f0f4ff', margin: 0, fontFamily: "'Space Grotesk', sans-serif" }}>My Courses</h3>
            <Button size="sm" onClick={() => navigate('/instructor/courses')}>View All</Button>
          </div>
          {courses.length === 0 ? (
            <EmptyState icon="📘" title="No courses yet" description="Create your first course" action={<Button size="sm" onClick={() => navigate('/instructor/courses/new')}>+ New Course</Button>} />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {courses.slice(0, 4).map(c => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#252d3d', borderRadius: 10 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: '#f0f4ff', marginBottom: 2 }}>{c.title}</div>
                    <div style={{ fontSize: 12, color: '#8892a4' }}>👥 {c.enrolledCount || 0} students</div>
                  </div>
                  <Badge variant={c.isPublished ? 'green' : 'yellow'}>{c.isPublished ? 'Published' : 'Draft'}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#f0f4ff', margin: 0, fontFamily: "'Space Grotesk', sans-serif" }}>Recent Quizzes</h3>
            <Button size="sm" onClick={() => navigate('/instructor/quizzes')}>View All</Button>
          </div>
          {quizzes.length === 0 ? (
            <EmptyState icon="📝" title="No quizzes yet" description="Create or generate an AI quiz" action={<Button size="sm" onClick={() => navigate('/instructor/quizzes/new')}>+ New Quiz</Button>} />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {quizzes.slice(0, 4).map(q => (
                <div key={q.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: '#252d3d', borderRadius: 10 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: '#f0f4ff', marginBottom: 2 }}>{q.title}</div>
                    <div style={{ fontSize: 12, color: '#8892a4' }}>❓ {q.questions?.length || 0} questions</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {q.aiGenerated && <Badge variant="purple">AI</Badge>}
                    <Badge variant={q.isPublished ? 'green' : 'yellow'}>{q.isPublished ? 'Live' : 'Draft'}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </InstructorLayout>
  );
}
