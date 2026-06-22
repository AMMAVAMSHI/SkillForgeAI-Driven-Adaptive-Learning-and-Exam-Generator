import React, { useState, useEffect } from 'react';
import { InstructorLayout } from '../../layouts/SidebarLayout';
import { PageHeader, Card, StatCard, Spinner, ProgressBar } from '../../components/common/UI';
import { instructorUserAPI } from '../../services/api';

export default function InstructorAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { instructorUserAPI.getAnalytics().then(r => setAnalytics(r.data.data)).finally(() => setLoading(false)); }, []);

  if (loading) return <InstructorLayout><Spinner /></InstructorLayout>;

  return (
    <InstructorLayout>
      <PageHeader title="Analytics" subtitle="Course and student performance overview" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatCard icon="📘" label="Total Courses" value={analytics?.totalCourses || 0} color="#6c63ff" />
        <StatCard icon="✅" label="Published" value={analytics?.publishedCourses || 0} color="#22c55e" />
        <StatCard icon="👥" label="Total Students" value={analytics?.totalStudents || 0} color="#3b82f6" />
        <StatCard icon="📝" label="Total Quizzes" value={analytics?.totalQuizzes || 0} color="#f59e0b" />
      </div>
      {analytics?.courseStats && analytics.courseStats.length > 0 && (
        <Card>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: '#f0f4ff', marginBottom: 16, fontFamily: "'Space Grotesk', sans-serif" }}>Course Enrollment</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {analytics.courseStats.map((c, i) => (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13 }}>
                  <span style={{ color: '#f0f4ff', fontWeight: 500 }}>{c.courseTitle}</span>
                  <span style={{ color: '#6c63ff', fontWeight: 600 }}>{c.enrolledCount} students</span>
                </div>
                <ProgressBar value={c.enrolledCount} max={Math.max(...analytics.courseStats.map(x => x.enrolledCount), 1)} />
              </div>
            ))}
          </div>
        </Card>
      )}
    </InstructorLayout>
  );
}
