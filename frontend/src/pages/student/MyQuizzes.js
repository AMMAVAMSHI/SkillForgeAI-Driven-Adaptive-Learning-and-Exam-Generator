import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { StudentLayout } from '../../layouts/SidebarLayout';
import { PageHeader, Card, Badge, Button, Spinner, EmptyState } from '../../components/common/UI';
import { studentQuizAPI } from '../../services/api';

export default function MyQuizzes() {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentQuizAPI.getAssigned().then(r => setQuizzes(r.data.data || [])).finally(() => setLoading(false));
  }, []);

  const diffColor = (d) => d === 'EASY' ? 'green' : d === 'HARD' ? 'red' : 'yellow';

  if (loading) return <StudentLayout><Spinner /></StudentLayout>;

  const pending = quizzes.filter(q => q.canAttempt);
  const completed = quizzes.filter(q => !q.canAttempt);

  return (
    <StudentLayout>
      <PageHeader title="My Quizzes" subtitle={`${quizzes.length} quizzes assigned`} />
      {quizzes.length === 0 ? (
        <EmptyState icon="📝" title="No quizzes assigned yet" description="Your instructor will assign quizzes to you" />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {pending.length > 0 && (
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#8892a4', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>⏳ Pending ({pending.length})</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {pending.map(q => (
                  <Card key={q.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
                        <Badge variant={diffColor(q.difficultyLevel)}>{q.difficultyLevel}</Badge>
                        {q.aiGenerated && <Badge variant="purple">🤖 AI Generated</Badge>}
                        {q.courseName && <Badge variant="blue">{q.courseName}</Badge>}
                      </div>
                      <h3 style={{ color: '#f0f4ff', fontSize: 15, fontWeight: 600, marginBottom: 4, fontFamily: "'Space Grotesk', sans-serif" }}>{q.title}</h3>
                      <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#8892a4', flexWrap: 'wrap' }}>
                        <span>❓ {q.questions?.length || 0} questions</span>
                        <span>⏱ {q.timeLimitMinutes} minutes</span>
                        <span>🎯 Pass: {q.passingScore}%</span>
                        <span>🔁 {q.maxAttempts - (q.attemptCount || 0)} attempts left</span>
                      </div>
                    </div>
                    <Button onClick={() => navigate(`/student/quizzes/${q.id}/take`)}>Start Quiz →</Button>
                  </Card>
                ))}
              </div>
            </div>
          )}
          {completed.length > 0 && (
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#8892a4', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>✅ Completed ({completed.length})</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {completed.map(q => (
                  <Card key={q.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, opacity: 0.7 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                        <Badge variant="default">Max attempts reached</Badge>
                        {q.courseName && <Badge variant="blue">{q.courseName}</Badge>}
                      </div>
                      <h3 style={{ color: '#f0f4ff', fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{q.title}</h3>
                      <div style={{ fontSize: 12, color: '#8892a4' }}>{q.attemptCount} attempt{q.attemptCount !== 1 ? 's' : ''} made</div>
                    </div>
                    <Badge variant="default">Completed</Badge>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </StudentLayout>
  );
}
