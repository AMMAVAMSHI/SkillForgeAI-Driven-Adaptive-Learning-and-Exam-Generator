import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { StudentLayout } from '../../layouts/SidebarLayout';
import { Card, Button, Badge, Spinner, Alert } from '../../components/common/UI';
import { studentQuizAPI } from '../../services/api';

export default function TakeQuiz() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [current, setCurrent] = useState(0);
  const [error, setError] = useState('');
  const [started, setStarted] = useState(false);

  useEffect(() => {
    studentQuizAPI.getById(id).then(r => { setQuiz(r.data.data); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  const handleSubmit = useCallback(async () => {
    if (!attempt || submitting) return;
    setSubmitting(true);
    try {
      const answersMap = {};
      Object.entries(answers).forEach(([qId, ans]) => { answersMap[parseInt(qId)] = ans; });
      const res = await studentQuizAPI.submit(attempt.id, answersMap);
      navigate(`/student/attempts/${attempt.id}/result`);
    } catch (e) { setError('Failed to submit quiz'); setSubmitting(false); }
  }, [attempt, answers, navigate, submitting]);

  useEffect(() => {
    if (!started || !timeLeft) return;
    if (timeLeft <= 0) { handleSubmit(); return; }
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, started, handleSubmit]);

  const startQuiz = async () => {
    try {
      const res = await studentQuizAPI.start(id);
      setAttempt(res.data.data);
      setTimeLeft((quiz.timeLimitMinutes || 30) * 60);
      setStarted(true);
    } catch (e) { setError(e.response?.data?.message || 'Failed to start quiz'); }
  };

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const isUrgent = timeLeft < 120;

  if (loading) return <StudentLayout><Spinner /></StudentLayout>;
  if (!quiz) return <StudentLayout><Alert type="error">Quiz not found</Alert></StudentLayout>;

  const questions = quiz.questions || [];

  if (!started) return (
    <StudentLayout>
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <Card>
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📝</div>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: '#f0f4ff', marginBottom: 8, fontFamily: "'Space Grotesk', sans-serif" }}>{quiz.title}</h1>
            {quiz.description && <p style={{ color: '#8892a4', fontSize: 14, marginBottom: 24 }}>{quiz.description}</p>}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 24, flexWrap: 'wrap', marginBottom: 28 }}>
              {[
                { icon: '❓', label: 'Questions', val: questions.length },
                { icon: '⏱', label: 'Time Limit', val: `${quiz.timeLimitMinutes} min` },
                { icon: '🎯', label: 'Passing Score', val: `${quiz.passingScore}%` },
                { icon: '🔁', label: 'Attempts Left', val: quiz.maxAttempts - (quiz.attemptCount || 0) },
              ].map(s => (
                <div key={s.label} style={{ padding: '12px 20px', background: '#252d3d', borderRadius: 10, textAlign: 'center' }}>
                  <div style={{ fontSize: 20, marginBottom: 4 }}>{s.icon}</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: '#f0f4ff' }}>{s.val}</div>
                  <div style={{ fontSize: 11, color: '#8892a4' }}>{s.label}</div>
                </div>
              ))}
            </div>
            {error && <Alert type="error">{error}</Alert>}
            <div style={{ background: '#252d3d', borderRadius: 10, padding: 14, marginBottom: 20, fontSize: 13, color: '#8892a4', textAlign: 'left' }}>
              <div style={{ fontWeight: 600, color: '#f59e0b', marginBottom: 6 }}>⚠️ Instructions</div>
              <ul style={{ paddingLeft: 16, lineHeight: 1.8 }}>
                <li>Timer starts when you click "Start Quiz"</li>
                <li>All answers are auto-saved as you go</li>
                <li>Quiz auto-submits when time runs out</li>
                <li>You can review before submitting</li>
              </ul>
            </div>
            {!quiz.canAttempt ? (
              <Alert type="warning">Maximum attempts reached for this quiz</Alert>
            ) : (
              <Button size="lg" onClick={startQuiz}>🚀 Start Quiz</Button>
            )}
          </div>
        </Card>
      </div>
    </StudentLayout>
  );

  const q = questions[current];

  return (
    <StudentLayout>
      {/* Header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, background: '#1e2535', padding: '14px 20px', borderRadius: 12, border: '1px solid #2a3349', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600, color: '#f0f4ff' }}>{quiz.title}</div>
          <div style={{ fontSize: 12, color: '#8892a4' }}>Question {current + 1} of {questions.length}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: isUrgent ? '#ef4444' : '#22c55e', fontVariantNumeric: 'tabular-nums' }}>
            {isUrgent && '⚠️ '}{formatTime(timeLeft)}
          </div>
          <Badge variant="purple">{Object.keys(answers).length}/{questions.length} answered</Badge>
        </div>
      </div>

      {/* Progress */}
      <div style={{ height: 4, background: '#2a3349', borderRadius: 2, marginBottom: 24, overflow: 'hidden' }}>
        <div style={{ height: '100%', background: '#6c63ff', borderRadius: 2, width: `${((current + 1) / questions.length) * 100}%`, transition: '0.3s' }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 240px', gap: 20 }}>
        {/* Question */}
        <Card>
          <div style={{ fontSize: 12, color: '#6c63ff', fontWeight: 600, marginBottom: 10 }}>QUESTION {current + 1}</div>
          <p style={{ fontSize: 16, color: '#f0f4ff', lineHeight: 1.6, marginBottom: 24 }}>{q.questionText}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {['A', 'B', 'C', 'D'].map(opt => {
              const val = q[`option${opt}`];
              if (!val) return null;
              const selected = answers[q.id] === opt;
              return (
                <div key={opt} onClick={() => setAnswers(a => ({ ...a, [q.id]: opt }))} style={{
                  padding: '14px 16px', borderRadius: 10, cursor: 'pointer', transition: '0.15s',
                  background: selected ? 'rgba(108,99,255,0.15)' : '#252d3d',
                  border: `1px solid ${selected ? '#6c63ff' : '#3a4460'}`,
                  color: selected ? '#6c63ff' : '#f0f4ff', display: 'flex', alignItems: 'center', gap: 12,
                }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, background: selected ? '#6c63ff' : '#3a4460', color: '#fff', flexShrink: 0 }}>{opt}</div>
                  <span style={{ fontSize: 14 }}>{val}</span>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
            <Button variant="secondary" onClick={() => setCurrent(c => Math.max(0, c - 1))} disabled={current === 0}>← Prev</Button>
            {current < questions.length - 1 ? (
              <Button onClick={() => setCurrent(c => c + 1)}>Next →</Button>
            ) : (
              <Button variant="success" onClick={handleSubmit} disabled={submitting}>{submitting ? 'Submitting...' : '✅ Submit Quiz'}</Button>
            )}
          </div>
        </Card>

        {/* Question nav */}
        <div>
          <Card style={{ padding: 16 }}>
            <div style={{ fontSize: 12, color: '#8892a4', fontWeight: 600, marginBottom: 12 }}>QUESTIONS</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
              {questions.map((_, i) => (
                <div key={i} onClick={() => setCurrent(i)} style={{
                  width: 32, height: 32, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: '0.15s',
                  background: current === i ? '#6c63ff' : answers[questions[i]?.id] ? 'rgba(34,197,94,0.2)' : '#252d3d',
                  color: current === i ? '#fff' : answers[questions[i]?.id] ? '#22c55e' : '#8892a4',
                  border: `1px solid ${current === i ? '#6c63ff' : answers[questions[i]?.id] ? '#22c55e50' : '#3a4460'}`,
                }}>{i + 1}</div>
              ))}
            </div>
            <div style={{ marginTop: 16, fontSize: 11, color: '#8892a4', lineHeight: 1.8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 10, height: 10, borderRadius: 2, background: '#6c63ff' }} /> Current</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 10, height: 10, borderRadius: 2, background: '#22c55e50' }} /> Answered</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><div style={{ width: 10, height: 10, borderRadius: 2, background: '#252d3d', border: '1px solid #3a4460' }} /> Unanswered</div>
            </div>
            <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #2a3349' }}>
              <Button variant="success" style={{ width: '100%', justifyContent: 'center' }} onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Submitting...' : '✅ Submit'}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </StudentLayout>
  );
}
