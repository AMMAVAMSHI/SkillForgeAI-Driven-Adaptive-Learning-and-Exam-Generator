import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { StudentLayout } from '../../layouts/SidebarLayout';
import { Card, Badge, Button, Spinner } from '../../components/common/UI';
import { studentQuizAPI } from '../../services/api';

export default function QuizResult() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentQuizAPI.getResult(id).then(r => setResult(r.data.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <StudentLayout><Spinner /></StudentLayout>;
  if (!result) return <StudentLayout><div style={{ color: '#ef4444' }}>Result not found</div></StudentLayout>;

  const pct = parseFloat(result.percentage || 0);
  const passed = result.passed;

  return (
    <StudentLayout>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <Card style={{ textAlign: 'center', marginBottom: 20, padding: 36 }}>
          <div style={{ fontSize: 64, marginBottom: 12 }}>{passed ? '🏆' : '📚'}</div>
          <h1 style={{ fontSize: 26, fontWeight: 700, color: '#f0f4ff', marginBottom: 6, fontFamily: "'Space Grotesk', sans-serif" }}>{passed ? 'Congratulations!' : 'Keep Practicing!'}</h1>
          <p style={{ color: '#8892a4', marginBottom: 24 }}>{result.quizTitle}</p>
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 120, height: 120, borderRadius: '50%', border: '6px solid ' + (passed ? '#22c55e' : '#ef4444'), marginBottom: 20 }}>
            <div>
              <div style={{ fontSize: 28, fontWeight: 700, color: passed ? '#22c55e' : '#ef4444' }}>{pct.toFixed(1)}%</div>
              <div style={{ fontSize: 11, color: '#8892a4' }}>Score</div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 20, flexWrap: 'wrap', marginBottom: 20 }}>
            {[{ icon: '✅', label: 'Correct', val: result.obtainedMarks, color: '#22c55e' }, { icon: '❌', label: 'Incorrect', val: (result.totalMarks - result.obtainedMarks), color: '#ef4444' }, { icon: '📊', label: 'Total', val: result.totalMarks, color: '#6c63ff' }, { icon: '🔁', label: 'Attempt', val: '#' + result.attemptNumber, color: '#f59e0b' }].map(s => (
              <div key={s.label} style={{ padding: '12px 16px', background: '#252d3d', borderRadius: 10, textAlign: 'center', minWidth: 90 }}>
                <div style={{ fontSize: 18 }}>{s.icon}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.val}</div>
                <div style={{ fontSize: 11, color: '#8892a4' }}>{s.label}</div>
              </div>
            ))}
          </div>
          <Badge variant={passed ? 'green' : 'red'}>{passed ? '✅ PASSED' : '❌ FAILED'}</Badge>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 20 }}>
            <Button variant="secondary" onClick={() => navigate('/student/quizzes')}>Back to Quizzes</Button>
            <Button onClick={() => navigate('/student/analytics')}>View Analytics</Button>
          </div>
        </Card>
        {result.answers && result.answers.length > 0 && (
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#f0f4ff', marginBottom: 16, fontFamily: "'Space Grotesk', sans-serif" }}>Answer Review</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {result.answers.map((a, i) => (
                <Card key={a.questionId} style={{ borderLeft: '4px solid ' + (a.isCorrect ? '#22c55e' : '#ef4444') }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                    <span style={{ fontSize: 12, color: '#8892a4' }}>Q{i + 1}</span>
                    <Badge variant={a.isCorrect ? 'green' : 'red'}>{a.isCorrect ? 'Correct' : 'Wrong'}</Badge>
                  </div>
                  <p style={{ color: '#f0f4ff', fontSize: 14, marginBottom: 10, lineHeight: 1.5 }}>{a.questionText}</p>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: 13 }}>
                    <div style={{ padding: '5px 12px', background: a.isCorrect ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)', borderRadius: 6, color: a.isCorrect ? '#22c55e' : '#ef4444' }}>Your: {a.selectedAnswer || 'Not answered'}</div>
                    {!a.isCorrect && <div style={{ padding: '5px 12px', background: 'rgba(34,197,94,0.15)', borderRadius: 6, color: '#22c55e' }}>Correct: {a.correctAnswer}</div>}
                  </div>
                  {a.explanation && <div style={{ marginTop: 8, padding: '8px 12px', background: '#252d3d', borderRadius: 6, fontSize: 13, color: '#8892a4' }}>💡 {a.explanation}</div>}
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
