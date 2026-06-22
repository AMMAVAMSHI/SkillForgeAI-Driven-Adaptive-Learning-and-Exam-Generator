import React, { useState, useEffect } from 'react';
import { StudentLayout } from '../../layouts/SidebarLayout';
import { PageHeader, Card, StatCard, Spinner, Badge } from '../../components/common/UI';
import { studentUserAPI } from '../../services/api';

export default function StudentAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentUserAPI.getAnalytics().then(r => setAnalytics(r.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <StudentLayout><Spinner /></StudentLayout>;
  if (!analytics) return <StudentLayout><div>No data</div></StudentLayout>;

  return (
    <StudentLayout>
      <PageHeader title="My Analytics" subtitle="Track your learning progress" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatCard icon="📚" label="Enrolled Courses" value={analytics.enrolledCourses || 0} color="#6c63ff" />
        <StatCard icon="✅" label="Quizzes Passed" value={analytics.passedQuizzes || 0} color="#22c55e" />
        <StatCard icon="❌" label="Quizzes Failed" value={analytics.failedQuizzes || 0} color="#ef4444" />
        <StatCard icon="📊" label="Avg. Score" value={`${analytics.averageScore || 0}%`} color="#3b82f6" />
      </div>

      {analytics.quizPerformance && analytics.quizPerformance.length > 0 && (
        <Card>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: '#f0f4ff', marginBottom: 16, fontFamily: "'Space Grotesk', sans-serif" }}>Quiz Performance</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {analytics.quizPerformance.map((q, i) => {
              const best = parseFloat(q.bestScore || 0);
              return (
                <div key={i} style={{ padding: '12px 16px', background: '#252d3d', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: '#f0f4ff', marginBottom: 3 }}>{q.quizTitle}</div>
                    <div style={{ fontSize: 12, color: '#8892a4' }}>{q.attempts} attempt{q.attempts !== 1 ? 's' : ''}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 11, color: '#8892a4' }}>Best Score</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: best >= 60 ? '#22c55e' : '#ef4444' }}>{best.toFixed(1)}%</div>
                    </div>
                    <div style={{ width: 80, height: 8, background: '#3a4460', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ width: `${best}%`, height: '100%', background: best >= 60 ? '#22c55e' : '#ef4444', borderRadius: 4 }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </StudentLayout>
  );
}
