import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { StudentLayout } from '../../layouts/SidebarLayout';
import { StatCard, Card, ProgressBar, Badge, Spinner, EmptyState } from '../../components/common/UI';
import { studentCourseAPI, studentQuizAPI, studentUserAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({ courses: [], quizzes: [], analytics: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [coursesRes, quizzesRes, analyticsRes] = await Promise.all([
          studentCourseAPI.getEnrolled(),
          studentQuizAPI.getAssigned(),
          studentUserAPI.getAnalytics(),
        ]);
        setData({
          courses: coursesRes.data.data || [],
          quizzes: quizzesRes.data.data || [],
          analytics: analyticsRes.data.data || {},
        });
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <StudentLayout><Spinner /></StudentLayout>;
  const { courses, quizzes, analytics } = data;
  const pendingQuizzes = quizzes.filter(q => q.canAttempt);

  return (
    <StudentLayout>
      {/* Welcome */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#f0f4ff', fontFamily: "'Space Grotesk', sans-serif", marginBottom: 4 }}>
          Welcome back, {user?.fullName?.split(' ')[0] || user?.username} 👋
        </h1>
        <p style={{ color: '#8892a4', fontSize: 14 }}>Continue your learning journey</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard icon="📚" label="Enrolled Courses" value={analytics?.enrolledCourses || 0} color="#6c63ff" />
        <StatCard icon="✅" label="Quizzes Passed" value={analytics?.passedQuizzes || 0} color="#22c55e" />
        <StatCard icon="📊" label="Average Score" value={`${analytics?.averageScore || 0}%`} color="#3b82f6" />
        <StatCard icon="🔔" label="Pending Quizzes" value={pendingQuizzes.length} color="#f59e0b" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Continue Learning */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#f0f4ff', margin: 0, fontFamily: "'Space Grotesk', sans-serif" }}>Continue Learning</h3>
            <button onClick={() => navigate('/student/my-courses')} style={{ background: 'none', border: 'none', color: '#6c63ff', fontSize: 13, cursor: 'pointer' }}>View all →</button>
          </div>
          {courses.length === 0 ? (
            <EmptyState icon="📚" title="No courses yet" description="Browse courses and enroll to get started" action={<button onClick={() => navigate('/student/courses')} style={{ padding: '8px 18px', background: '#6c63ff', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>Browse Courses</button>} />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {courses.slice(0, 3).map(c => (
                <div key={c.id} onClick={() => navigate(`/student/courses/${c.id}`)} style={{ padding: 12, background: '#252d3d', borderRadius: 10, cursor: 'pointer', border: '1px solid #3a4460' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <span style={{ fontSize: 14, fontWeight: 500, color: '#f0f4ff' }}>{c.title}</span>
                    <Badge variant={c.difficultyLevel === 'BEGINNER' ? 'green' : 'yellow'}>{c.difficultyLevel}</Badge>
                  </div>
                  <ProgressBar value={c.progressPercentage || 0} />
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Pending Quizzes */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: '#f0f4ff', margin: 0, fontFamily: "'Space Grotesk', sans-serif" }}>Pending Quizzes</h3>
            <button onClick={() => navigate('/student/quizzes')} style={{ background: 'none', border: 'none', color: '#6c63ff', fontSize: 13, cursor: 'pointer' }}>View all →</button>
          </div>
          {pendingQuizzes.length === 0 ? (
            <EmptyState icon="🎉" title="All done!" description="You have no pending quizzes" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {pendingQuizzes.slice(0, 4).map(q => (
                <div key={q.id} onClick={() => navigate(`/student/quizzes/${q.id}/take`)} style={{ padding: 12, background: '#252d3d', borderRadius: 10, cursor: 'pointer', border: '1px solid #3a4460', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: '#f0f4ff', marginBottom: 3 }}>{q.title}</div>
                    <div style={{ fontSize: 11, color: '#8892a4' }}>⏱ {q.timeLimitMinutes} min · {q.questions?.length || 0} questions</div>
                  </div>
                  <Badge variant="purple">Start →</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </StudentLayout>
  );
}
